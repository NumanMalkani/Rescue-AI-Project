import SOSRequest from "../models/SOSRequest.js";
import { getIO } from "../config/socket.js";

// User: send SOS
export const sendSOS = async (req, res) => {
    try {
        const { lat, lng, address, message } = req.body;

        if (!lat || !lng) {
            return res.status(400).json({ message: "GPS coordinates are required" });
        }

        const sos = await SOSRequest.create({
            user: req.user._id,
            location: { lat: parseFloat(lat), lng: parseFloat(lng), address },
            message: message || "SOS Emergency! Please send help immediately.",
        });

        const populated = await sos.populate("user", "name email phone");

        // Real-time alert to admins
        try {
            const io = getIO();
            io.emit("sos_alert", {
                sosId: sos._id,
                user: { name: req.user.name, email: req.user.email, phone: req.user.phone },
                location: sos.location,
                message: sos.message,
                createdAt: sos.createdAt,
            });
        } catch (_) { }

        res.status(201).json({ message: "SOS sent successfully. Help is on the way.", sos });
    } catch (error) {
        console.error("SOS error:", error);
        res.status(500).json({ message: "Failed to send SOS" });
    }
};

// User: get own SOS history
export const getMySOS = async (req, res) => {
    try {
        const requests = await SOSRequest.find({ user: req.user._id })
            .populate("assignedTeam", "name status")
            .sort({ createdAt: -1 })
            .lean();
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch SOS history" });
    }
};

// Admin: get all SOS requests
export const getAllSOS = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const requests = await SOSRequest.find(filter)
            .populate("user", "name email phone")
            .populate("assignedTeam", "name status")
            .sort({ createdAt: -1 })
            .lean();

        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch SOS requests" });
    }
};

// Admin: update SOS status
export const updateSOSStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, assignedTeam } = req.body;

        const update = { status, respondedBy: req.user._id };
        if (assignedTeam) update.assignedTeam = assignedTeam;
        if (status === "resolved") update.resolvedAt = new Date();

        const sos = await SOSRequest.findByIdAndUpdate(id, update, { new: true })
            .populate("user", "name email phone");

        if (!sos) return res.status(404).json({ message: "SOS request not found" });

        // Notify via socket
        try {
            const io = getIO();
            io.emit("sos_updated", { sosId: id, status });
        } catch (_) { }

        res.json({ message: "SOS updated", sos });
    } catch (error) {
        res.status(500).json({ message: "Failed to update SOS" });
    }
};
