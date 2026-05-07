import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        message: { type: String, required: true },
        type: {
            type: String,
            enum: ["alert", "broadcast", "warning", "info", "sos"],
            default: "info",
        },
        severity: {
            type: String,
            enum: ["low", "medium", "high", "critical"],
            default: "medium",
        },
        targetAreas: [{ type: String }], // area names or "all"
        targetRoles: [{ type: String, enum: ["admin", "user", "volunteer", "rescue"] }],
        sentBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        isPublic: { type: Boolean, default: true },
        expiresAt: { type: Date },
    },
    { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ type: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
