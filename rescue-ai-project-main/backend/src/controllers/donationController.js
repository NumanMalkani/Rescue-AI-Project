import Donation from "../models/Donation.js";
import Donor from "../models/Donor.js";
import { createDonationWithDonor } from "../services/donation.service.js";

const isValidDonationPayload = (body) => {
  if (!body?.donor?.name || !body?.donor?.type) return false;
  if (!body?.type) return false;
  if (body.type === "MONEY" && !body.amount) return false;
  if (body.type === "ITEM" && (!Array.isArray(body.items) || !body.items.length))
    return false;
  if (body.type === "ITEM" && !body.assignedCampId) return false;
  return true;
};

// Public: create donation (money/items)
export const createDonation = async (req, res) => {
  try {
    if (!isValidDonationPayload(req.body)) {
      return res.status(400).json({ message: "Invalid donation payload" });
    }

    const result = await createDonationWithDonor(req.body);
    res.status(201).json(result);
  } catch (error) {
    console.error("Create donation error:", error);
    res.status(500).json({ message: "Failed to create donation" });
  }
};

// Admin: list donations
export const getDonations = async (req, res) => {
  try {
    const { campId, donorId, type, status } = req.query;
    const query = {};
    if (campId) query.assignedCampId = campId;
    if (donorId) query.donorId = donorId;
    if (type) query.type = type;
    if (status) query.status = status;

    const donations = await Donation.find(query)
      .populate("donorId", "name type")
      .populate("assignedCampId", "name")
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    console.error("Get donations error:", error);
    res.status(500).json({ message: "Failed to fetch donations" });
  }
};

// Public: donation transparency feed
export const getPublicDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const donations = await Donation.find({ status: { $in: ["RECEIVED", "ALLOCATED", "DELIVERED"] } })
      .populate("donorId", "name type location")
      .populate("assignedCampId", "name location")
      .sort({ createdAt: -1 })
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    const total = await Donation.countDocuments({ status: { $in: ["RECEIVED", "ALLOCATED", "DELIVERED"] } });

    const result = donations.map(d => ({
      donorName: d.donorId?.name || "Anonymous",
      donorType: d.donorId?.type || "individual",
      donorLocation: d.donorId?.location || "",
      donationType: d.type,
      amount: d.amount || null,
      currency: d.currency || "INR",
      items: d.items || [],
      disaster: d.assignedCampId?.name || "General Relief",
      status: d.status,
      date: d.createdAt,
    }));

    res.json({ donations: result, total, page: parseInt(page) });
  } catch (error) {
    console.error("Public donations error:", error);
    res.status(500).json({ message: "Failed to fetch donations" });
  }
};
