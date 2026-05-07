import mongoose from "mongoose";

const dispatchLogSchema = new mongoose.Schema(
    {
        alertId: { type: mongoose.Schema.Types.ObjectId, ref: "DisasterAlert", required: true },
        zoneId: { type: mongoose.Schema.Types.ObjectId, ref: "RiskZone", required: true },
        rescueTeamId: { type: mongoose.Schema.Types.ObjectId, ref: "RescueTeam", required: true },
        status: {
            type: String,
            enum: ["DISPATCHED", "ARRIVED", "RESOLVED", "CANCELLED"],
            default: "DISPATCHED"
        },
        etaMinutes: Number,
        distanceKm: Number,
        timeline: [
            {
                status: String,
                timestamp: { type: Date, default: Date.now },
            }
        ],
    },
    { timestamps: true }
);

export default mongoose.model("DispatchLog", dispatchLogSchema);
