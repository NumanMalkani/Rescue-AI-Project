import express from "express";
import multer from "multer";
import path from "path";
import {
    createReport,
    getMyReports,
    getAllReports,
    updateReportStatus,
    getVerifiedReports,
} from "../controllers/disasterReportController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, "report-" + unique + path.extname(file.originalname));
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|webp/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) cb(null, true);
        else cb(new Error("Only image files allowed"));
    },
});

// Public
router.get("/verified", getVerifiedReports);

// User (authenticated)
router.post("/", protect, upload.single("image"), createReport);
router.get("/mine", protect, getMyReports);

// Admin
router.get("/", protect, authorizeRoles("admin"), getAllReports);
router.patch("/:id/status", protect, authorizeRoles("admin"), updateReportStatus);

export default router;
