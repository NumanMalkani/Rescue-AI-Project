import mongoose from "mongoose";

const { Schema } = mongoose;

const donorSchema = new Schema(
  {
    type: { type: String, enum: ["PERSON", "ORG"], required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    totalDonatedAmount: { type: Number, default: 0 },
    totalDonationsCount: { type: Number, default: 0 },
    recognitionRank: {
      type: String,
      enum: ["BRONZE", "SILVER", "GOLD", "PLATINUM"],
      default: "BRONZE",
    },
    lastDonationAt: { type: Date },
  },
  { timestamps: true }
);

// Allow multiple donors without email/phone, but enforce uniqueness when present.
donorSchema.index({ email: 1 }, { unique: true, sparse: true });
donorSchema.index({ phone: 1 }, { unique: true, sparse: true });
donorSchema.index({ totalDonatedAmount: -1 });

export default mongoose.model("Donor", donorSchema);
