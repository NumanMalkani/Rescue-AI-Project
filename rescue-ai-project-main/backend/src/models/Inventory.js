import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
    {
        campId: { type: mongoose.Schema.Types.ObjectId, ref: "ReliefCamp", required: true },
        itemName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 0 },
        unit: { type: String, default: "units" },
        lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

export default mongoose.model("Inventory", inventorySchema);
