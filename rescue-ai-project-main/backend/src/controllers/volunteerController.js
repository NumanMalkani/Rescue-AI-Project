import Volunteer from "../models/Volunteer.js";
import User from "../models/User.js";

// User: register as volunteer
export const registerVolunteer = async (req, res) => {
    try {
        const existing = await Volunteer.findOne({ user: req.user._id });
        if (existing) {
            return res.status(400).json({ message: "You are already registered as a volunteer" });
        }

        const { skills, availability, bio, emergencyContact } = req.body;

        const volunteer = await Volunteer.create({
            user: req.user._id,
            skills: Array.isArray(skills) ? skills : (skills ? skills.split(",").map(s => s.trim()) : []),
            availability,
            bio,
            emergencyContact,
        });

        res.status(201).json({ message: "Volunteer registration submitted", volunteer });
    } catch (error) {
        console.error("Register volunteer error:", error);
        res.status(500).json({ message: "Failed to register" });
    }
};

// User: get own volunteer profile
export const getMyVolunteerProfile = async (req, res) => {
    try {
        const volunteer = await Volunteer.findOne({ user: req.user._id })
            .populate("user", "name email phone")
            .lean();
        if (!volunteer) return res.status(404).json({ message: "Not registered as volunteer" });
        res.json(volunteer);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch profile" });
    }
};

// Admin: get all volunteers
export const getAllVolunteers = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const volunteers = await Volunteer.find(filter)
            .populate("user", "name email phone location")
            .populate("approvedBy", "name")
            .sort({ createdAt: -1 })
            .lean();

        res.json(volunteers);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch volunteers" });
    }
};

// Admin: approve or reject volunteer
export const updateVolunteerStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, assignedZone } = req.body;

        const update = {
            status,
            approvedBy: req.user._id,
            approvedAt: new Date(),
        };
        if (assignedZone) update.assignedZone = assignedZone;

        const volunteer = await Volunteer.findByIdAndUpdate(id, update, { new: true })
            .populate("user", "name email");

        if (!volunteer) return res.status(404).json({ message: "Volunteer not found" });

        res.json({ message: `Volunteer ${status}`, volunteer });
    } catch (error) {
        res.status(500).json({ message: "Failed to update volunteer" });
    }
};

// Admin: log volunteer activity
export const logVolunteerActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { action, location, hours } = req.body;

        const volunteer = await Volunteer.findByIdAndUpdate(
            id,
            {
                $push: { activityLog: { action, location, hours: parseFloat(hours) || 0 } },
                $inc: { totalHours: parseFloat(hours) || 0 },
            },
            { new: true }
        );

        if (!volunteer) return res.status(404).json({ message: "Volunteer not found" });
        res.json({ message: "Activity logged", volunteer });
    } catch (error) {
        res.status(500).json({ message: "Failed to log activity" });
    }
};

// Admin: assign volunteer to disaster
export const assignVolunteer = async (req, res) => {
    try {
        const { id } = req.params;
        const { assignedDisaster, assignedZone } = req.body;

        const volunteer = await Volunteer.findByIdAndUpdate(
            id,
            { assignedDisaster, assignedZone, status: "active" },
            { new: true }
        ).populate("user", "name email");

        if (!volunteer) return res.status(404).json({ message: "Volunteer not found" });
        res.json({ message: "Volunteer assigned", volunteer });
    } catch (error) {
        res.status(500).json({ message: "Failed to assign volunteer" });
    }
};
