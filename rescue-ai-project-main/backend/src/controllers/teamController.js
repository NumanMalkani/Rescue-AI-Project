import RescueTeam from "../models/RescueTeam.js";
import Log from "../models/Log.js";

export const getTeams = async (req, res) => {
  try {
    const teams = await RescueTeam.find({})
      .populate("members.user", "name email")
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({ message: "Failed to fetch teams" });
  }
};

export const createTeam = async (req, res) => {
  try {
    const team = await RescueTeam.create(req.body);
    await Log.create({
      level: "info",
      action: "team_created",
      user: req.user._id,
      meta: { teamId: team._id },
    });
    res.status(201).json(team);
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({ message: "Failed to create team" });
  }
};

export const updateTeam = async (req, res) => {
  try {
    const team = await RescueTeam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!team) return res.status(404).json({ message: "Team not found" });

    await Log.create({
      level: "info",
      action: "team_updated",
      user: req.user._id,
      meta: { teamId: team._id },
    });

    res.json(team);
  } catch (error) {
    console.error("Update team error:", error);
    res.status(500).json({ message: "Failed to update team" });
  }
};

export const deleteTeam = async (req, res) => {
  try {
    await RescueTeam.findByIdAndDelete(req.params.id);
    await Log.create({
      level: "warning",
      action: "team_deleted",
      user: req.user._id,
      meta: { teamId: req.params.id },
    });
    res.json({ message: "Team deleted" });
  } catch (error) {
    console.error("Delete team error:", error);
    res.status(500).json({ message: "Failed to delete team" });
  }
};


