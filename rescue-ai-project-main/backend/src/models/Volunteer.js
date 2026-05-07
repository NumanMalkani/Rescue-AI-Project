import mongoose from "mongoose";

const volunteerSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        skills: [{ type: String }],
        availability: {
            type: String,
            enum: ["full-time", "part-time", "weekends", "on-call"],
            default: "on-call",
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "active", "inactive"],
            default: "pending",
        },
        assignedZone: { type: String },
        assignedDisaster: { type: mongoose.Schema.Types.ObjectId, ref: "DisasterAlert" },
        activityLog: [
            {
                date: { type: Date, default: Date.now },
                action: String,
                location: String,
                hours: Number,
            },
        ],
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        approvedAt: { type: Date },
        bio: { type: String },
        emergencyContact: {
            name: String,
            phone: String,
            relation: String,
        },
        totalHours: { type: Number, default: 0 },
    },
    { timestamps: true }
);

volunteerSchema.index({ user: 1 });
volunteerSchema.index({ status: 1 });

export default mongoose.model("Volunteer", volunteerSchema);
