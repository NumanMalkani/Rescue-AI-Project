import DisasterAlert from "../models/DisasterAlert.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import RescueTeam from "../models/RescueTeam.js";
import RiskZone from "../models/RiskZone.js";
import { getSafetyInstructions } from "../utils/safetyInstructions.js";

const ACTIVE_ALERT_STATUSES = ["open", "acknowledged", "active"];

const computeZoneCenter = (zone) => {
  const coords = zone?.polygon?.coordinates?.[0] || [];
  if (!coords.length) return null;
  const sum = coords.reduce(
    (acc, [lng, lat]) => [acc[0] + lng, acc[1] + lat],
    [0, 0]
  );
  return { lng: sum[0] / coords.length, lat: sum[1] / coords.length };
};

// Public: list active alerts with safety instructions + zone location
export const getPublicActiveAlerts = async (req, res) => {
  try {
    const alerts = await DisasterAlert.find({
      status: { $in: ACTIVE_ALERT_STATUSES },
    })
      .sort({ createdAt: -1 })
      .populate("zoneId", "name riskLevel")
      .lean();

    const response = alerts.map((a) => ({
      id: a._id,
      disasterType: a.type,
      severity: a.severity,
      message: a.message || a.title || a.description || "Alert",
      zone: {
        id: a.zoneId?._id,
        name: a.zoneId?.name || a.zoneName || "Unknown zone",
        riskLevel: a.zoneId?.riskLevel,
      },
      createdAt: a.createdAt,
    }));

    res.json(response);
  } catch (error) {
    console.error("Public alerts error:", error);
    res.status(500).json({ message: "Failed to fetch alerts" });
  }
};

// Public: request emergency help (no login required)
export const createPublicHelpRequest = async (req, res) => {
  try {
    const { name, phone, peopleCount, location, message } = req.body;
    const hasLat = location?.lat !== undefined && location?.lat !== null;
    const hasLng = location?.lng !== undefined && location?.lng !== null;
    if (!name || !phone || !hasLat || !hasLng || !message) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const point = {
      type: "Point",
      coordinates: [Number(location.lng), Number(location.lat)],
    };

    const riskZone = await RiskZone.findOne({
      riskLevel: { $in: ["HIGH", "CRITICAL", "high", "critical"] },
      boundary: { $geoIntersects: { $geometry: point } },
    }).lean();

    let assignedTeam = null;
    let priority = "medium";
    if (riskZone) {
      priority = "high";
      assignedTeam = await RescueTeam.findOne({
        status: "DISPATCHED",
        currentLocation: { $near: { $geometry: point } },
      });
    }

    const request = await EmergencyRequest.create({
      reporterName: name,
      reporterPhone: phone,
      peopleCount: Number(peopleCount || 1),
      source: "public",
      description: message,
      priority,
      location: {
        coordinates: {
          lat: Number(location.lat),
          lng: Number(location.lng),
        },
      },
      zoneId: riskZone?._id,
      assignedTeam: assignedTeam?._id,
    });

    // Notify admin control room
    const io = req.app.locals.io;
    if (io) {
      io.emit("help.requested", {
        id: request._id,
        name,
        phone,
        peopleCount: request.peopleCount,
        priority: request.priority,
        location: request.location?.coordinates,
        zoneId: request.zoneId,
        assignedTeam: request.assignedTeam,
        createdAt: request.createdAt,
      });
    }

    res.status(201).json({ message: "Help request submitted", request });
  } catch (error) {
    console.error("Public help request error:", error);
    res.status(500).json({ message: "Failed to submit help request" });
  }
};
