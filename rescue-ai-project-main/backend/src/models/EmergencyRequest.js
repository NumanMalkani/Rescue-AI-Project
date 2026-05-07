import mongoose from "mongoose";

const emergencyRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reporterName: { type: String },
    reporterPhone: { type: String },
    peopleCount: { type: Number, default: 1 },
    source: { type: String, default: "user" }, // user/public/admin
    alert: { type: mongoose.Schema.Types.ObjectId, ref: "DisasterAlert" },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "assigned", "in_progress", "resolved", "cancelled"],
      default: "pending",
    },
    location: {
      address: String,
      city: String,
      state: String,
      country: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    zoneId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Area",
    },
    assignedTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RescueTeam",
    },
  },
  { timestamps: true }
);

export default mongoose.model("EmergencyRequest", emergencyRequestSchema);


