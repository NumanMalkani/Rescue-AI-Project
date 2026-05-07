import SensorReading from "../models/SensorReading.js";
import RiskZone from "../models/RiskZone.js";

const extractMetrics = (body = {}) => {
  const source =
    body.metrics && typeof body.metrics === "object" ? body.metrics : body;

  const metrics = {};
  const mappings = {
    temperature: ["temperature", "temp"],
    humidity: ["humidity", "hum"],
    gas: ["gas", "gasLevel", "gas_level"],
    waterLevel: ["waterLevel", "water_level", "waterlevel"],
    vibration: ["vibration", "vibe"],
  };

  Object.entries(mappings).forEach(([key, aliases]) => {
    for (const alias of aliases) {
      if (source[alias] !== undefined && source[alias] !== null) {
        const value = Number(source[alias]);
        if (!Number.isNaN(value)) metrics[key] = value;
        break;
      }
    }
  });

  return metrics;
};

// Sensor: ingest a reading
export const ingestReading = async (req, res) => {
  try {
    const sensor = req.sensor;
    const { ts, sequence, quality } = req.body;

    const metrics = extractMetrics(req.body);
    const required = ["temperature", "humidity", "gas", "waterLevel", "vibration"];
    const missing = required.filter((k) => metrics[k] === undefined);
    if (missing.length) {
      return res.status(400).json({
        message: `Missing required metrics: ${missing.join(", ")}`,
      });
    }

    let areaId =
      sensor.areaId || sensor.zoneId || req.body.areaId || req.body.zoneId;

    if (!areaId) {
      return res.status(400).json({ message: "areaId is required" });
    }

    let area = null;
    if (areaId) {
      area = await RiskZone.findById(areaId);
    }

    if (!area && req.body.zoneId) {
      area = await RiskZone.findById(req.body.zoneId);
    }

    if (!area && sensor?.location?.type === "Point") {
      area = await RiskZone.findOne({
        boundary: { $geoIntersects: { $geometry: sensor.location } },
      });
    }

    if (area) {
      areaId = area._id;
      console.log(`Sensor reading mapped to Area: ${area.name}`);
    } else {
      return res.status(404).json({ message: "Area not found for reading" });
    }

    const reading = await SensorReading.create({
      sensorId: sensor._id,
      areaId,
      ts: ts ? new Date(ts) : new Date(),
      metrics,
      sequence,
      quality,
      // Store legacy field only if explicitly provided
      ...(req.body.zoneId ? { zoneId: req.body.zoneId } : {}),
    });

    // Prediction runs on a scheduler (riskEngine), not on every ingest

    // Update sensor last seen
    sensor.lastSeenAt = new Date();
    await sensor.save();

    res.status(201).json(reading);
  } catch (error) {
    console.error("Ingest reading error:", error);
    res.status(500).json({ message: "Failed to ingest reading" });
  }
};

// Admin/rescue: list recent readings by sensor deviceId
export const getReadingsByDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const readings = await SensorReading.find()
      .populate({
        path: "sensorId",
        match: { deviceId },
        select: "deviceId name",
      })
      .sort({ ts: -1 })
      .limit(limit);

    const filtered = readings.filter((r) => r.sensorId);
    res.json(filtered);
  } catch (error) {
    console.error("Get readings error:", error);
    res.status(500).json({ message: "Failed to fetch readings" });
  }
};
