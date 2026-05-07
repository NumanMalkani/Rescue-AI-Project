import mongoose from "mongoose";

const { Schema } = mongoose;

const rescueTeamSchema = new Schema(
  {
    // Core fields for automatic dispatch
    name: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["AVAILABLE", "DISPATCHED", "ON_ROUTE", "ARRIVED", "COMPLETED"],
      default: "AVAILABLE",
    },
    currentLocation: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    capacity: { type: Number, default: 0 },
    lastUpdatedAt: { type: Date, default: Date.now },

    // Existing optional fields (kept for backward compatibility)
    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User" },
        role: String,
      },
    ],
    specialization: String,
    baseLocation: {
      city: String,
      state: String,
      country: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
  },
  { timestamps: true }
);

rescueTeamSchema.index({ currentLocation: "2dsphere" });
rescueTeamSchema.index({ status: 1 });

export default mongoose.model("RescueTeam", rescueTeamSchema);


