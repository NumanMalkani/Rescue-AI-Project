import EmergencyRequest from "../models/EmergencyRequest.js";
import RescueTeam from "../models/RescueTeam.js";
import Log from "../models/Log.js";

// User: create emergency request
export const createRequest = async (req, res) => {
  try {
    const request = await EmergencyRequest.create({
      ...req.body,
      user: req.user._id,
    });

    await Log.create({
      level: "info",
      action: "emergency_request_created",
      user: req.user._id,
      meta: { requestId: request._id },
    });

    // WebSocket broadcast as a new report/incident
    const io = req.app.locals.io;
    if (io) {
      io.emit("report.created", {
        id: request._id,
        description: request.description,
        priority: request.priority,
        status: request.status,
        location: request.location?.coordinates,
        createdAt: request.createdAt,
      });
    }

    res.status(201).json(request);
  } catch (error) {
    console.error("Create request error:", error);
    res.status(500).json({ message: "Failed to create request" });
  }
};

// Admin / rescue: list requests with filters
export const getRequests = async (req, res) => {
  try {
    const { status, teamId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (teamId) query.assignedTeam = teamId;

    // Rescue role only sees own team requests (simpler rule)
    if (req.user.role === "rescue") {
      const team = await RescueTeam.findOne({ "members.user": req.user._id });
      if (team) {
        query.assignedTeam = team._id;
      } else {
        query.assignedTeam = null;
      }
    }

    const requests = await EmergencyRequest.find(query)
      .populate("user", "name email")
      .populate("assignedTeam", "name")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error("Get requests error:", error);
    res.status(500).json({ message: "Failed to fetch requests" });
  }
};

// Admin: assign rescue team
export const assignTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { teamId } = req.body;

    const team = await RescueTeam.findById(teamId);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const request = await EmergencyRequest.findByIdAndUpdate(
      id,
      { assignedTeam: teamId, status: "assigned" },
      { new: true }
    );

    await Log.create({
      level: "info",
      action: "request_team_assigned",
      user: req.user._id,
      meta: { requestId: id, teamId },
    });

    res.json(request);
  } catch (error) {
    console.error("Assign team error:", error);
    res.status(500).json({ message: "Failed to assign team" });
  }
};

// Rescue / admin: update status
export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "assigned",
      "in_progress",
      "resolved",
      "cancelled",
    ];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const request = await EmergencyRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    await Log.create({
      level: "info",
      action: "request_status_updated",
      user: req.user._id,
      meta: { requestId: id, status },
    });

    // WebSocket broadcast for status changes
    const io = req.app.locals.io;
    if (io) {
      io.emit("report.updated", {
        id: request._id,
        status: request.status,
        updatedAt: request.updatedAt,
      });
    }

    res.json(request);
  } catch (error) {
    console.error("Update request status error:", error);
    res.status(500).json({ message: "Failed to update request status" });
  }
};


