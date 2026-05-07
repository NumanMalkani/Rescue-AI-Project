import Notification from "../models/Notification.js";
import { getIO } from "../config/socket.js";

// Admin: create and broadcast notification
export const createNotification = async (req, res) => {
    try {
        const { title, message, type, severity, targetAreas, targetRoles, isPublic, expiresAt } = req.body;

        const notification = await Notification.create({
            title,
            message,
            type: type || "info",
            severity: severity || "medium",
            targetAreas: Array.isArray(targetAreas) ? targetAreas : [],
            targetRoles: Array.isArray(targetRoles) ? targetRoles : [],
            sentBy: req.user._id,
            isPublic: isPublic !== false,
            expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        });

        // Real-time broadcast
        try {
            const io = getIO();
            io.emit("new_notification", notification);
        } catch (_) { }

        res.status(201).json({ message: "Notification sent", notification });
    } catch (error) {
        console.error("Create notification error:", error);
        res.status(500).json({ message: "Failed to send notification" });
    }
};

// Public / User: get all active notifications
export const getNotifications = async (req, res) => {
    try {
        const filter = {
            $or: [
                { expiresAt: { $gt: new Date() } },
                { expiresAt: { $exists: false } },
                { expiresAt: null },
            ],
        };

        const notifications = await Notification.find(filter)
            .populate("sentBy", "name")
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch notifications" });
    }
};

// Admin: get all notifications
export const getAllNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({})
            .populate("sentBy", "name email")
            .sort({ createdAt: -1 })
            .lean();
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch notifications" });
    }
};

// Admin: delete notification
export const deleteNotification = async (req, res) => {
    try {
        await Notification.findByIdAndDelete(req.params.id);
        res.json({ message: "Notification deleted" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete notification" });
    }
};

// User: mark notification as read
export const markAsRead = async (req, res) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, {
            $addToSet: { readBy: req.user._id },
        });
        res.json({ message: "Marked as read" });
    } catch (error) {
        res.status(500).json({ message: "Failed to mark as read" });
    }
};
