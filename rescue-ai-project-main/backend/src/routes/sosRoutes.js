import express from "express";
import {
    sendSOS,
    getMySOS,
    getAllSOS,
    updateSOSStatus,
} from "../controllers/sosController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// User
router.post("/", protect, sendSOS);
router.get("/mine", protect, getMySOS);

// Admin
router.get("/", protect, authorizeRoles("admin"), getAllSOS);
router.patch("/:id/status", protect, authorizeRoles("admin"), updateSOSStatus);

export default router;
