import mongoose from "mongoose";

const sosRequestSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        location: {
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
            address: { type: String },
        },
        message: { type: String, default: "SOS Emergency! Please send help immediately." },
        status: {
            type: String,
            enum: ["active", "acknowledged", "dispatched", "resolved"],
            default: "active",
        },
        assignedTeam: { type: mongoose.Schema.Types.ObjectId, ref: "RescueTeam" },
        resolvedAt: { type: Date },
        respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

sosRequestSchema.index({ user: 1, createdAt: -1 });
sosRequestSchema.index({ status: 1 });

export default mongoose.model("SOSRequest", sosRequestSchema);
