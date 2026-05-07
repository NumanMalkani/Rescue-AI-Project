import express from "express";
import {
  getPublicActiveAlerts,
  createPublicHelpRequest,
} from "../controllers/publicController.js";

const router = express.Router();

router.get("/alerts/active", getPublicActiveAlerts);
router.post("/help-request", createPublicHelpRequest);

export default router;
