import mongoose from "mongoose";

const predictionHistorySchema = new mongoose.Schema(
  {
    ts: { type: Date, default: Date.now },
    riskScore: { type: Number, min: 0, max: 1 },
    features: {
      rainfallAvg: Number,
      waterLevelAvg: Number,
      trendDirection: {
        type: String,
        enum: ["rising", "stable", "falling"],
      },
    },
  },
  { _id: false }
);

const riskZoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["flood", "fire", "earthquake", "multi"],
      required: true,
    },

    riskLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low",
    },
    boundary: {
      type: {
        type: String,
        enum: ["Polygon"],
        required: true,
      },
      coordinates: {
        type: [[[Number]]],
        required: true,
      },
    },

    lastPredictedAt: Date,
    predictionHistory: [predictionHistorySchema],
  },
  { timestamps: true }
);
riskZoneSchema.index({ boundary: "2dsphere" });

export default mongoose.model("RiskZone", riskZoneSchema);