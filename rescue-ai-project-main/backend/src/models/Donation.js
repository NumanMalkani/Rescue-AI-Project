import mongoose from "mongoose";

const { Schema } = mongoose;

const itemSchema = new Schema(
  {
    category: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "unit" },
    estimatedValue: { type: Number },
  },
  { _id: false }
);

const donationSchema = new Schema(
  {
    donorId: { type: Schema.Types.ObjectId, ref: "Donor", required: true },
    type: { type: String, enum: ["MONEY", "ITEM"], required: true },
    status: {
      type: String,
      enum: ["PLEDGED", "RECEIVED", "ALLOCATED", "DELIVERED"],
      default: "RECEIVED",
    },
    amount: { type: Number },
    currency: { type: String, default: "INR" },
    items: { type: [itemSchema], default: [] },
    assignedCampId: { type: Schema.Types.ObjectId, ref: "ReliefCamp" },
    transactionRef: { type: String, trim: true },
    idempotencyKey: { type: String, trim: true },
  },
  { timestamps: true }
);

donationSchema.index({ donorId: 1, createdAt: -1 });
donationSchema.index({ assignedCampId: 1, status: 1 });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

export default mongoose.model("Donation", donationSchema);
