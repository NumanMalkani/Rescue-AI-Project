import DisasterReport from "../models/DisasterReport.js";
import { getIO } from "../config/socket.js";
import path from "path";
import fs from "fs";

// User: submit a disaster report
export const createReport = async (req, res) => {
    try {
        const {
            title,
            description,
            disasterType,
            severity,
            lat,
            lng,
            address,
            city,
            state,
        } = req.body;

        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const report = await DisasterReport.create({
            reportedBy: req.user._id,
            title,
            description,
            disasterType,
            severity: severity || "medium",
            location: {
                address,
                city,
                state,
                coordinates: {
                    lat: parseFloat(lat) || 0,
                    lng: parseFloat(lng) || 0,
                },
            },
            imageUrl,
        });

        // Notify admins via socket
        try {
            const io = getIO();
            io.emit("new_disaster_report", { reportId: report._id, title, disasterType });
        } catch (_) { }

        res.status(201).json({ message: "Disaster report submitted successfully", report });
    } catch (error) {
        console.error("Create report error:", error);
        res.status(500).json({ message: "Failed to submit report" });
    }
};

// User: get own reports
export const getMyReports = async (req, res) => {
    try {
        const reports = await DisasterReport.find({ reportedBy: req.user._id })
            .sort({ createdAt: -1 })
            .lean();
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch reports" });
    }
};

// Admin: get all reports
export const getAllReports = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const reports = await DisasterReport.find(filter)
            .populate("reportedBy", "name email phone")
            .populate("verifiedBy", "name")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .lean();

        const total = await DisasterReport.countDocuments(filter);
        res.json({ reports, total, page: parseInt(page) });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch reports" });
    }
};

// Admin: verify or reject report
export const updateReportStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNote } = req.body;

        const report = await DisasterReport.findByIdAndUpdate(
            id,
            {
                status,
                adminNote,
                verifiedBy: req.user._id,
                verifiedAt: new Date(),
            },
            { new: true }
        ).populate("reportedBy", "name email");

        if (!report) return res.status(404).json({ message: "Report not found" });

        res.json({ message: `Report ${status}`, report });
    } catch (error) {
        res.status(500).json({ message: "Failed to update report" });
    }
};

// Public: get verified reports (for map)
export const getVerifiedReports = async (req, res) => {
    try {
        const reports = await DisasterReport.find({ status: "verified" })
            .select("title disasterType severity location imageUrl createdAt")
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch reports" });
    }
};
