import express from "express";
import {
  createReliefCamp,
  getReliefCamps,
} from "../controllers/reliefCampController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public list
router.get("/", getReliefCamps);

// Admin create
router.post("/", protect, authorizeRoles("admin"), createReliefCamp);

export default router;
