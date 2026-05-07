import mongoose from "mongoose";

const { Schema } = mongoose;

const metricsSchema = new Schema(
  {
    temperature: {
      type: Number,
      required: true,
      min: -50,
      max: 100,
    },
    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    gas: {
      type: Number,
      required: true,
      min: 0,
    },
    waterLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    vibration: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const sensorReadingSchema = new Schema(
  {
    // Minimal required fields
    sensorId: { type: Schema.Types.ObjectId, ref: "Sensor", required: true },
    areaId: { type: Schema.Types.ObjectId, ref: "Area", required: true },
    ts: { type: Date, required: true },
    metrics: { type: metricsSchema, required: true },

    // Optional/advanced fields
    // Backward-compatible field name (deprecated)
    zoneId: { type: Schema.Types.ObjectId, ref: "Area" },
    quality: {
      type: String,
      enum: ["good", "noisy", "bad"],
      default: "good",
    },
    sequence: { type: Number },
    ingestedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sensorReadingSchema.index({ sensorId: 1, ts: -1 });
sensorReadingSchema.index({ areaId: 1, ts: -1 });
sensorReadingSchema.index({ zoneId: 1, ts: -1 });

export default mongoose.model("SensorReading", sensorReadingSchema);
