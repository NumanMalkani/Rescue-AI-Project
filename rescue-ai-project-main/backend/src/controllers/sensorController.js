import crypto from "crypto";
import Sensor from "../models/Sensor.js";
import Log from "../models/Log.js";

const normalizeCapabilities = (capabilities = []) =>
  capabilities.map((c) => String(c).toLowerCase());

// Admin: register a new sensor and return API key once
export const createSensor = async (req, res) => {
  try {
    const { deviceId, name, location, capabilities, areaId, zoneId } = req.body;
    if (!deviceId || !name || !location || !capabilities?.length) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const resolvedAreaId = areaId || zoneId;

    const apiKey = crypto.randomBytes(24).toString("hex");
    const apiKeyHash = crypto.createHash("sha256").update(apiKey).digest("hex");

    const sensor = await Sensor.create({
      deviceId,
      name,
      location,
      capabilities: normalizeCapabilities(capabilities),
      areaId: resolvedAreaId,
      zoneId: resolvedAreaId || zoneId,
      apiKeyHash,
    });

    await Log.create({
      level: "info",
      action: "sensor_registered",
      user: req.user?._id,
      meta: { sensorId: sensor._id, deviceId: sensor.deviceId },
    });

    res.status(201).json({
      sensor,
      apiKey, // Return once. Store securely on device.
      message: "Sensor registered. Save the API key securely.",
    });
  } catch (error) {
    console.error("Create sensor error:", error);
    res.status(500).json({ message: "Failed to register sensor" });
  }
};

// Admin/rescue: list sensors
export const getSensors = async (req, res) => {
  try {
    const sensors = await Sensor.find().sort({ createdAt: -1 });
    res.json(sensors);
  } catch (error) {
    console.error("Get sensors error:", error);
    res.status(500).json({ message: "Failed to fetch sensors" });
  }
};

// Admin/rescue: get one sensor
export const getSensorById = async (req, res) => {
  try {
    const sensor = await Sensor.findById(req.params.id);
    if (!sensor) return res.status(404).json({ message: "Sensor not found" });
    res.json(sensor);
  } catch (error) {
    console.error("Get sensor error:", error);
    res.status(500).json({ message: "Failed to fetch sensor" });
  }
};

// Admin: update sensor status or metadata
export const updateSensor = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.capabilities) {
      updates.capabilities = normalizeCapabilities(updates.capabilities);
    }
    if (updates.zoneId && !updates.areaId) {
      updates.areaId = updates.zoneId;
    }
    if (updates.areaId && !updates.zoneId) {
      updates.zoneId = updates.areaId;
    }

    const sensor = await Sensor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    if (!sensor) return res.status(404).json({ message: "Sensor not found" });
    res.json(sensor);
  } catch (error) {
    console.error("Update sensor error:", error);
    res.status(500).json({ message: "Failed to update sensor" });
  }
};

import RiskZone from "../models/RiskZone.js";
import SensorReading from "../models/SensorReading.js";
import { runRiskEvaluation } from "../services/riskEngine.js";

// Admin: Simulate a disaster (High risk sensor data) to instantly trigger real-time alerts
export const simulateDisaster = async (req, res) => {
  try {
    // Find or create a zone
    let zone = await RiskZone.findOne();
    if (!zone) {
      zone = await RiskZone.create({
        name: "Test Demozone Capital",
        type: "flood",
        riskLevel: "low",
        boundary: { type: "Polygon", coordinates: [[[0,0], [0,1], [1,1], [1,0], [0,0]]] }
      });
    }

    // Insert critical emergency sensor reading (Flood)
    const reading = await SensorReading.create({
      areaId: zone._id,
      zoneId: zone._id,
      metrics: { waterLevel: 85, temperature: 40, gas: 100, vibration: 1.0 },
      ts: new Date()
    });

    // Fire the automatic Prediction Risk Engine synchronously to generate the alert
    await runRiskEvaluation();

    res.json({ message: "✅ Flood simulated. Auto-alert generated in real-time!", zone: zone.name });
  } catch (error) {
    console.error("Simulate error:", error);
    res.status(500).json({ message: "Simulation failed", error: error.message });
  }
};

