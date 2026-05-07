import Donor from "../models/Donor.js";
import { listDonorsWithRanking } from "../services/donation.service.js";

// Admin: list donors
export const getDonors = async (req, res) => {
  try {
    const donors = await Donor.find().sort({ createdAt: -1 });
    res.json(donors);
  } catch (error) {
    console.error("Get donors error:", error);
    res.status(500).json({ message: "Failed to fetch donors" });
  }
};

// Admin: ranking list
export const getDonorRanking = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const donors = await listDonorsWithRanking(limit);
    res.json(donors);
  } catch (error) {
    console.error("Get donor ranking error:", error);
    res.status(500).json({ message: "Failed to fetch donor ranking" });
  }
};
