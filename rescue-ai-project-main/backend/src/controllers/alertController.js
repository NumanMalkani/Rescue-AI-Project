import DisasterAlert from "../models/DisasterAlert.js";
import Log from "../models/Log.js";

// Admin: create alert
export const createAlert = async (req, res) => {
  try {
    const alert = await DisasterAlert.create({
      ...req.body,
      createdBy: req.user._id,
    });

    await Log.create({
      level: "info",
      action: "alert_created",
      user: req.user._id,
      meta: { alertId: alert._id },
    });

    // WebSocket broadcast for real-time dashboards
    const io = req.app.locals.io;
    if (io) {
      io.emit("alert.sent", {
        id: alert._id,
        title: alert.title,
        severity: alert.severity,
        status: alert.status,
        createdAt: alert.createdAt,
      });
    }

    res.status(201).json(alert);
  } catch (error) {
    console.error("Create alert error:", error);
    res.status(500).json({ message: "Failed to create alert" });
  }
};

// Public: list alerts, with optional location-based filters
export const getAlerts = async (req, res) => {
  try {
    const { city, state, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (city) query["location.city"] = city;
    if (state) query["location.state"] = state;

    const alerts = await DisasterAlert.find(query).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    console.error("Get alerts error:", error);
    res.status(500).json({ message: "Failed to fetch alerts" });
  }
};

export const getAlertById = async (req, res) => {
  try {
    const alert = await DisasterAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });
    res.json(alert);
  } catch (error) {
    console.error("Get alert error:", error);
    res.status(500).json({ message: "Failed to fetch alert" });
  }
};

export const updateAlert = async (req, res) => {
  try {
    const alert = await DisasterAlert.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    await Log.create({
      level: "info",
      action: "alert_updated",
      user: req.user._id,
      meta: { alertId: alert._id },
    });

    res.json(alert);
  } catch (error) {
    console.error("Update alert error:", error);
    res.status(500).json({ message: "Failed to update alert" });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const alert = await DisasterAlert.findByIdAndDelete(req.params.id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    await Log.create({
      level: "warning",
      action: "alert_deleted",
      user: req.user._id,
      meta: { alertId: alert._id },
    });

    res.json({ message: "Alert deleted" });
  } catch (error) {
    console.error("Delete alert error:", error);
    res.status(500).json({ message: "Failed to delete alert" });
  }
};


