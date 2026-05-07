import mongoose from "mongoose";

const { Schema } = mongoose;

const disasterAlertSchema = new Schema(
  {
    // Basic alert fields (legacy + prediction usage)
    title: { type: String },
    description: { type: String },
    message: { type: String },
    type: {
      type: String,
      enum: [
        "flood",
        "earthquake",
        "fire",
        "gas",
        "cyclone",
        "landslide",
        "other",
      ],
      default: "other",
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low",
    },
    status: {
      type: String,
      enum: ["active", "resolved", "upcoming", "open", "acknowledged"],
      default: "active",
    },

    // Unified zone reference (Area)
    zoneId: { type: Schema.Types.ObjectId, ref: "Area" },
    zoneName: { type: String },
    sensorId: { type: Schema.Types.ObjectId, ref: "Sensor" },

    // Safety guidance
    instructions: { type: [String], default: [] },
    recommendedAction: { type: String },

    // Source of the alert
    source: {
      type: String,
      enum: ["prediction", "sensor", "manual"],
      default: "manual",
    },

    // Optional geo location for legacy alerts
    location: {
      city: String,
      state: String,
      country: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

disasterAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });
disasterAlertSchema.index({ zoneId: 1, createdAt: -1 });
disasterAlertSchema.index({ type: 1, createdAt: -1 });

export default mongoose.model("DisasterAlert", disasterAlertSchema);


