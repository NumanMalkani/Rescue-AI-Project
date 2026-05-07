import express from "express";
import {
  createDonation,
  getDonations,
  getPublicDonations,
} from "../controllers/donationController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public donate & transparency
router.post("/", createDonation);
router.get("/public", getPublicDonations);

// Admin list
router.get("/", protect, authorizeRoles("admin"), getDonations);

export default router;
