import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
    level: { type: String, default: "info" },
    action: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    meta: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.model("Log", logSchema);
