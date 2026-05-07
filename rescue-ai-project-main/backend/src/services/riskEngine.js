import RiskZone from "../models/RiskZone.js";
import SensorReading from "../models/SensorReading.js";
import DisasterAlert from "../models/DisasterAlert.js";
import { getSocketIO } from "../config/socket.js";

const VIBRATION_THRESHOLD = Number(process.env.VIBRATION_THRESHOLD || 2.5);
const ALERT_COOLDOWN_MINUTES = 10;

// Convert risk to status
const statusFromRisk = (riskLevel) => {
  if (riskLevel === "HIGH" || riskLevel === "CRITICAL") return "unsafe";
  if (riskLevel === "MEDIUM") return "at_risk";
  return "safe";
};

// Evaluate sensor metrics
const evaluateRisk = (metrics) => {
  const waterLevel = Number(metrics?.waterLevel ?? 0);
  const temperature = Number(metrics?.temperature ?? 0);
  const gas = Number(metrics?.gas ?? 0);
  const vibration = Number(metrics?.vibration ?? 0);

  if (gas > 400) {
    return { riskLevel: "HIGH", disasterType: "gas", message: `Gas leak detected (${gas} ppm)` };
  }

  if (temperature > 55 && gas > 350) {
    return { riskLevel: "HIGH", disasterType: "fire", message: `Fire risk: Temp ${temperature}°C Gas ${gas}ppm` };
  }

  if (vibration > VIBRATION_THRESHOLD) {
    return { riskLevel: "HIGH", disasterType: "earthquake", message: `Abnormal ground vibration detected` };
  }

  if (waterLevel > 70) {
    return { riskLevel: "HIGH", disasterType: "flood", message: `Flood danger: Water level ${waterLevel}` };
  }

  if (waterLevel >= 40) {
    return { riskLevel: "MEDIUM", disasterType: "flood", message: `Water rising: ${waterLevel}` };
  }

  return { riskLevel: "SAFE", disasterType: null, message: "RiskZone safe" };
};

// Prevent duplicate alerts
const shouldCreateAlert = async (areaId, disasterType) => {
  const since = new Date(Date.now() - ALERT_COOLDOWN_MINUTES * 60 * 1000);

  const recent = await DisasterAlert.findOne({
    zoneId: areaId,
    type: disasterType,
    createdAt: { $gte: since },
    status: "active",
  });

  return !recent;
};

export const runRiskEvaluation = async () => {
  console.log("Running risk evaluation cycle");

  const areas = await RiskZone.find();

  for (const area of areas) {

    // get latest reading of area
    const reading = await SensorReading.findOne({
      $or: [{ areaId: area._id }, { zoneId: area._id }],
    }).sort({ ts: -1 });

    if (!reading) continue;

    const result = evaluateRisk(reading.metrics);

    // update area risk
    await RiskZone.updateOne(
      { _id: area._id },
      {
        riskLevel: result.riskLevel,
        status: statusFromRisk(result.riskLevel),
        lastUpdated: new Date(),
      }
    );

    // create alert if HIGH
    if (result.riskLevel === "HIGH") {

      const allow = await shouldCreateAlert(area._id, result.disasterType);
      if (!allow) continue;

      const createdAlert = await DisasterAlert.create({
        title: `${result.disasterType.toUpperCase()} ALERT`,
        message: result.message,
        type: result.disasterType,
        severity: "high",
        status: "active",
        zoneId: area._id,
        zoneName: area.name,
        source: "prediction",
      });

      // 🔥 SOCKET BROADCAST
      const io = getSocketIO();
      if (io) {
        io.emit("new_alert", {
          _id: createdAlert._id,
          disasterType: createdAlert.type,
          severity: createdAlert.severity,
          message: createdAlert.message,
          zone: {
            id: area._id,
            name: area.name,
            riskLevel: result.riskLevel,
          },
          createdAt: createdAlert.createdAt,
        });

        console.log("🚨 Alert broadcasted");
      }
    }
  }
};

// start scheduler
export default function startRiskEngine() {
  console.log("Risk engine started");
  setInterval(runRiskEvaluation, 30000);
}