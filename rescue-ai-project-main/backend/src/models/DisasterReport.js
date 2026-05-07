import mongoose from "mongoose";

const disasterReportSchema = new mongoose.Schema(
  {
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    disasterType: {
      type: String,
      enum: ["flood", "earthquake", "fire", "cyclone", "landslide", "gas", "drought", "other"],
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    location: {
      address: String,
      city: String,
      state: String,
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    imageUrl: { type: String },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected", "resolved"],
      default: "pending",
    },
    adminNote: { type: String },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

disasterReportSchema.index({ reportedBy: 1, createdAt: -1 });
disasterReportSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("DisasterReport", disasterReportSchema);
