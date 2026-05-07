import express from "express";
import {
  createAlert,
  getAlerts,
  getAlertById,
  updateAlert,
  deleteAlert,
} from "../controllers/alertController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/", getAlerts);
router.get("/:id", getAlertById);
router.post("/", protect, authorizeRoles("admin"), createAlert);
router.put("/:id", protect, authorizeRoles("admin"), updateAlert);
router.delete("/:id", protect, authorizeRoles("admin"), deleteAlert);

export default router;


