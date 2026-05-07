import ReliefCamp from "../models/ReliefCamp.js";

// Admin: create relief camp
export const createReliefCamp = async (req, res) => {
  try {
    const { name, location, status, capacity, contact } = req.body;
    if (!name || !location?.coordinates) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const camp = await ReliefCamp.create({
      name,
      location,
      status,
      capacity,
      contact,
    });

    res.status(201).json(camp);
  } catch (error) {
    console.error("Create camp error:", error);
    res.status(500).json({ message: "Failed to create relief camp" });
  }
};

// Public: list camps
export const getReliefCamps = async (req, res) => {
  try {
    const camps = await ReliefCamp.find().sort({ createdAt: -1 });
    res.json(camps);
  } catch (error) {
    console.error("Get camps error:", error);
    res.status(500).json({ message: "Failed to fetch relief camps" });
  }
};
