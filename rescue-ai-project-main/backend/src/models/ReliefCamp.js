import mongoose from "mongoose";

const { Schema } = mongoose;

const reliefCampSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    location: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "FULL"],
      default: "ACTIVE",
    },
    capacity: { type: Number, default: 0 },
    currentOccupancy: { type: Number, default: 0 },
    contact: {
      phone: String,
      email: String,
    },
  },
  { timestamps: true }
);

reliefCampSchema.index({ location: "2dsphere" });
reliefCampSchema.index({ status: 1 });

export default mongoose.model("ReliefCamp", reliefCampSchema);
