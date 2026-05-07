import express from "express";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  updateMyProfile,
  changePassword,
  getUserDashboard,
} from "../controllers/userController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// User self-service routes (require auth only)
router.get("/dashboard", protect, getUserDashboard);
router.patch("/me", protect, updateMyProfile);
router.patch("/me/password", protect, changePassword);

// Admin-only user management
router.get("/", protect, authorizeRoles("admin"), getUsers);
router.post("/", protect, authorizeRoles("admin"), createUser);
router.put("/:id", protect, authorizeRoles("admin"), updateUser);
router.delete("/:id", protect, authorizeRoles("admin"), deleteUser);

export default router;
