import User from "../models/User.js";
import DisasterAlert from "../models/DisasterAlert.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import Log from "../models/Log.js";
import Sensor from "../models/Sensor.js";
import RescueTeam from "../models/RescueTeam.js";
import Donation from "../models/Donation.js";
import Donor from "../models/Donor.js";
import ReliefCamp from "../models/ReliefCamp.js";
import RiskZone from "../models/RiskZone.js";

const ACTIVE_ALERT_STATUSES = ["open", "acknowledged", "active"];

// Basic dashboard stats and charts data
export const getDashboardStats = async (req, res) => {
  try {
    const [userCount, activeAlerts, pendingRequests] = await Promise.all([
      User.countDocuments({}),
      DisasterAlert.countDocuments({ status: { $in: ACTIVE_ALERT_STATUSES } }),
      EmergencyRequest.countDocuments({ status: { $in: ["pending", "assigned", "in_progress"] } }),
    ]);

    // Simple chart data: requests by status
    const statusAgg = await EmergencyRequest.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const requestsByStatus = statusAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    // Latest logs
    const latestLogs = await Log.find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("user", "name email role");

    res.json({
      cards: {
        users: userCount,
        activeAlerts,
        pendingRequests,
      },
      charts: {
        requestsByStatus,
      },
      logs: latestLogs,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Failed to load dashboard" });
  }
};

// Admin: overview cards for new React dashboard
export const getDashboardOverview = async (req, res) => {
  try {
    const [
      totalAlerts,
      activeAlerts,
      totalSensors,
      activeRescueTeams,
      donationSum,
      totalDonors,
      totalReliefCamps,
    ] = await Promise.all([
      DisasterAlert.countDocuments({}),
      DisasterAlert.countDocuments({ status: { $in: ACTIVE_ALERT_STATUSES } }),
      Sensor.countDocuments({}),
      RescueTeam.countDocuments({
        status: { $nin: ["INACTIVE", "inactive"] },
      }),
      Donation.aggregate([
        { $match: { type: "MONEY" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Donor.countDocuments({}),
      ReliefCamp.countDocuments({}),
    ]);
    const totalDonationAmount =
      donationSum.length > 0 ? donationSum[0].total : 0;

    res.json({
      totalAlerts,
      activeAlerts,
      totalSensors,
      activeRescueTeams,
      totalDonationsAmount: totalDonationAmount,
      totalDonors,
      totalReliefCamps,
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    res.status(500).json({ message: "Failed to load overview" });
  }
};

// Admin: list zones with risk level and latest score
export const getZoneRisk = async (req, res) => {
  try {
    const zones = await RiskZone.find({}, "name riskLevel currentRiskScore predictionHistory")
      .sort({ name: 1 })
      .lean();

    const result = zones.map((z) => {
      const history = z.predictionHistory || [];
      const latest = history.length ? history[history.length - 1] : null;
      return {
        zoneId: z._id,
        name: z.name,
        riskLevel: z.riskLevel,
        riskScore: z.currentRiskScore ?? latest?.riskScore ?? null,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Zone risk error:", error);
    res.status(500).json({ message: "Failed to load zone risk" });
  }
};

// Admin: total money donations per day (last 7 days)
export const getDonationStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 6);

    const agg = await Donation.aggregate([
      { $match: { type: "MONEY", createdAt: { $gte: start } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const totalsByDay = agg.reduce((acc, item) => {
      acc[item._id] = item.total;
      return acc;
    }, {});

    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, totalAmount: totalsByDay[key] || 0 });
    }

    res.json(days);
  } catch (error) {
    console.error("Donation stats error:", error);
    res.status(500).json({ message: "Failed to load donation stats" });
  }
};

// Admin: rescue team status distribution
export const getRescueStatus = async (req, res) => {
  try {
    const agg = await RescueTeam.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const normalize = (status) => {
      if (!status) return "UNKNOWN";
      const s = String(status).toUpperCase();
      if (s === "AVAILABLE") return "AVAILABLE";
      if (s === "DISPATCHED") return "DISPATCHED";
      if (s === "ON_ROUTE" || s === "ON_MISSION") return "ON_ROUTE";
      if (s === "ARRIVED") return "ARRIVED";
      if (s === "COMPLETED") return "COMPLETED";
      if (s === "INACTIVE") return "INACTIVE";
      return s;
    };

    const buckets = {
      AVAILABLE: 0,
      DISPATCHED: 0,
      ON_ROUTE: 0,
      ARRIVED: 0,
      COMPLETED: 0,
      INACTIVE: 0,
    };

    agg.forEach((item) => {
      const key = normalize(item._id);
      if (buckets[key] === undefined) buckets[key] = 0;
      buckets[key] += item.count;
    });

    res.json(buckets);
  } catch (error) {
    console.error("Rescue status error:", error);
    res.status(500).json({ message: "Failed to load rescue status" });
  }
};


