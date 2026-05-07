import crypto from "crypto";
import Sensor from "../models/Sensor.js";

// Sensor API key auth (x-sensor-key / x-api-key) + deviceId
export const authenticateSensor = async (req, res, next) => {
  try {
    const apiKey =
      req.headers["x-sensor-key"] || req.headers["x-api-key"] || "";
    const deviceId = req.params.deviceId || req.body.deviceId;

    if (!apiKey) {
      return res.status(401).json({ message: "Sensor API key missing" });
    }
    if (!deviceId) {
      return res.status(400).json({ message: "Sensor deviceId missing" });
    }

    const apiKeyHash = crypto.createHash("sha256").update(apiKey).digest("hex");
    const sensor = await Sensor.findOne({ deviceId, apiKeyHash });
    if (!sensor) {
      return res.status(401).json({ message: "Invalid sensor credentials" });
    }

    req.sensor = sensor;
    next();
  } catch (error) {
    console.error("Sensor auth error:", error);
    return res.status(500).json({ message: "Sensor auth failed" });
  }
};
