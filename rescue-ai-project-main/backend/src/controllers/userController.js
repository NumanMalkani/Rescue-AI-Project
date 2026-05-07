import User from "../models/User.js";
import Log from "../models/Log.js";
import bcrypt from "bcryptjs";
import EmergencyRequest from "../models/EmergencyRequest.js";

// Admin-only: list users with basic filters
export const getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const users = await User.find(query).select("-password");
    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || "Password@123", salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || "user",
    });

    await Log.create({
      level: "info",
      action: "admin_create_user",
      user: req.user._id,
      meta: { createdUser: user._id },
    });

    res.status(201).json({ id: user._id });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ message: "Failed to create user" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { name, email, phone, role, isActive },
      { new: true }
    ).select("-password");

    res.json(user);
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    await Log.create({
      level: "warning",
      action: "admin_delete_user",
      user: req.user._id,
      meta: { deletedUser: id },
    });
    res.json({ message: "User deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// User: update own profile
export const updateMyProfile = async (req, res) => {
  try {
    const { name, phone, location } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, location },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

// User: change own password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    if (newPassword.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Failed to change password" });
  }
};

// User: get own dashboard summary
export const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const requests = await EmergencyRequest.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      user: req.user,
      requests,
      requestStats: {
        total: requests.length,
        pending: requests.filter(r => r.status === "pending").length,
        resolved: requests.filter(r => r.status === "resolved").length,
      },
    });
  } catch (error) {
    console.error("User dashboard error:", error);
    res.status(500).json({ message: "Failed to load user dashboard" });
  }
};

