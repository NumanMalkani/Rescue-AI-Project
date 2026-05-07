import express from "express";
import {
  getDashboardStats,
  getDashboardOverview,
  getZoneRisk,
  getDonationStats,
  getRescueStatus,
} from "../controllers/dashboardController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/stats",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);

// New analytics endpoints for React charts
router.get("/overview", protect, authorizeRoles("admin"), getDashboardOverview);
router.get("/zone-risk", protect, authorizeRoles("admin"), getZoneRisk);
router.get(
  "/donation-stats",
  protect,
  authorizeRoles("admin"),
  getDonationStats
);
router.get(
  "/rescue-status",
  protect,
  authorizeRoles("admin"),
  getRescueStatus
);

export default router;


