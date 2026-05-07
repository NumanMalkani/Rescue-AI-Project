import express from "express";
import {
  createRequest,
  getRequests,
  assignTeam,
  updateRequestStatus,
} from "../controllers/requestController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// User: create request
router.post("/", protect, authorizeRoles("user", "admin", "rescue"), createRequest);

// Admin + rescue: list requests
router.get(
  "/",
  protect,
  authorizeRoles("admin", "rescue"),
  getRequests
);

// Admin: assign team
router.put(
  "/:id/assign-team",
  protect,
  authorizeRoles("admin"),
  assignTeam
);

// Admin + rescue: update status
router.put(
  "/:id/status",
  protect,
  authorizeRoles("admin", "rescue"),
  updateRequestStatus
);

export default router;


