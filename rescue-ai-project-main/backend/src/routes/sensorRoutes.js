import express from "express";
import {
  createSensor,
  getSensors,
  getSensorById,
  updateSensor,
  simulateDisaster
} from "../controllers/sensorController.js";
import {
  ingestReading,
  getReadingsByDevice,
} from "../controllers/sensorReadingController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { authenticateSensor } from "../middleware/sensorAuthMiddleware.js";

const router = express.Router();

// Sensor ingestion (ESP32 -> backend)
router.post("/:deviceId/readings", authenticateSensor, ingestReading);

// Admin/rescue read access
router.get("/", protect, authorizeRoles("admin", "rescue"), getSensors);
router.get("/:id", protect, authorizeRoles("admin", "rescue"), getSensorById);
router.get(
  "/:deviceId/readings",
  protect,
  authorizeRoles("admin", "rescue"),
  getReadingsByDevice
);

// Admin manage sensors
router.post("/simulate", protect, authorizeRoles("admin"), simulateDisaster);
router.post("/", protect, authorizeRoles("admin"), createSensor);
router.put("/:id", protect, authorizeRoles("admin"), updateSensor);

export default router;
