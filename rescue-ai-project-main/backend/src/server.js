import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { setSocketIO } from "./config/socket.js";
import startRiskEngine from "./services/riskEngine.js";
import { Server as SocketIOServer } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import sensorRoutes from "./routes/sensorRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import donorRoutes from "./routes/donorRoutes.js";
import reliefCampRoutes from "./routes/reliefCampRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import riskZoneRoutes from "./routes/riskZone.routes.js";
import disasterReportRoutes from "./routes/disasterReportRoutes.js";
import volunteerRoutes from "./routes/volunteerRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

connectDB();

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/relief-camps", reliefCampRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/zones", riskZoneRoutes);
app.use("/api/reports", disasterReportRoutes);
app.use("/api/volunteers", volunteerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/sos", sosRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Disaster Management API running" });
});

// WebSocket (Socket.IO) setup for real-time updates
const io = new SocketIOServer(server, {
  cors: { origin: "*" },
});
setSocketIO(io);
console.log("Socket.IO registered");
app.locals.io = io;

io.on("connection", (socket) => {
  console.log("WebSocket client connected", socket.id);
  socket.on("disconnect", () => {
    console.log("WebSocket client disconnected", socket.id);
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global Error:", err);
  res.status(err.statusCode || 500).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startRiskEngine();
});
