import mongoose from "mongoose";

const { Schema } = mongoose;

const sensorSchema = new Schema(
  {
    // Minimal required fields
    deviceId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    location: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    capabilities: {
      type: [String],
      enum: ["temp", "rain", "water_level", "gas", "vibration"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // Optional/advanced fields
    areaId: { type: Schema.Types.ObjectId, ref: "Area" },
    // Backward-compatible field name (deprecated)
    zoneId: { type: Schema.Types.ObjectId, ref: "Area" },
    apiKeyHash: { type: String, select: false },
    lastSeenAt: { type: Date },
    firmwareVersion: { type: String },
  },
  { timestamps: true }
);

sensorSchema.index({ location: "2dsphere" });
sensorSchema.index({ areaId: 1 });
sensorSchema.index({ zoneId: 1 });
sensorSchema.index({ lastSeenAt: -1 });

export default mongoose.model("Sensor", sensorSchema);
