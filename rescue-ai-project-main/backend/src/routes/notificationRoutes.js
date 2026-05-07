import express from "express";
import {
    createNotification,
    getNotifications,
    getAllNotifications,
    deleteNotification,
    markAsRead,
} from "../controllers/notificationController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public notifications feed
router.get("/public", getNotifications);

// User: mark as read
router.patch("/:id/read", protect, markAsRead);

// Admin
router.post("/", protect, authorizeRoles("admin"), createNotification);
router.get("/", protect, authorizeRoles("admin"), getAllNotifications);
router.delete("/:id", protect, authorizeRoles("admin"), deleteNotification);

export default router;
