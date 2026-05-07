import express from "express";
import {
  getDonors,
  getDonorRanking,
} from "../controllers/donorController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorizeRoles("admin"), getDonors);
router.get("/ranking", protect, authorizeRoles("admin"), getDonorRanking);

export default router;
