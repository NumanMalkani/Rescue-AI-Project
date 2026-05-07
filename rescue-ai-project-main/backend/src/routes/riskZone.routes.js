import express from "express";
import RiskZone from "../models/RiskZone.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/*
  CREATE RISK ZONE
  Admin creates a geographic prediction zone (polygon area).
*/
router.post("/", protect, async (req, res) => {
  try {
    const { name, type, riskLevel, boundary, polygon, code } = req.body;

    // ---- BASIC VALIDATION ----
    const geo = polygon || boundary;
    if (!name || !type || !riskLevel || !geo) {
      return res.status(400).json({
        message: "name, type, riskLevel and boundary/polygon are required",
      });
    }

    // GeoJSON validation
    if (
      geo.type !== "Polygon" ||
      !Array.isArray(geo.coordinates) ||
      geo.coordinates.length === 0
    ) {
      return res.status(400).json({
        message: "Invalid boundary format. Must be GeoJSON Polygon",
      });
    }

    // Create zone
    const zone = await RiskZone.create({
      name,
      type: type || "multi",  // default to multi if needed
      riskLevel: String(riskLevel).toLowerCase(),
      boundary: geo,
      lastPredictedAt: new Date(),
    });

    res.status(201).json({
      message: "Risk zone created successfully",
      zone,
    });
  } catch (error) {
    console.error("Zone create error:", error);
    res.status(500).json({
      message: "Failed to create risk zone",
      error: error.message,
    });
  }
});

/*
  GET ALL ZONES
  Used by dashboard map to display all monitored areas
*/
router.get("/", async (req, res) => {
  try {
    const zones = await RiskZone.find().sort({ createdAt: -1 });
    res.json(zones);
  } catch (error) {
    console.error("Get zones error:", error);
    res.status(500).json({ message: "Failed to fetch zones" });
  }
});

export default router;
