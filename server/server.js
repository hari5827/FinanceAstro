import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

// Import routes only AFTER dotenv.config()
const { default: authRoutes } =
  await import("./routes/authRoutes.js");

const { default: reportRoutes } =
  await import("./routes/reportRoutes.js");

const { default: analysisRoutes } =
  await import("./routes/analysisRoutes.js");

const { default: recommendationRoutes } =
  await import("./routes/recommendationRoutes.js");

const { default: reminderRoutes } =
  await import("./routes/reminderRoutes.js");  

const { default: dashboardRoutes } =
  await import("./routes/dashboardRoutes.js");

const { default: progressRoutes } =
  await import("./routes/progressRoutes.js");  

const { default: learningProgressRoutes } =
  await import("./routes/learningProgressRoutes.js");
// Middleware
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FinanceAstro API is running",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/learning-progress", learningProgressRoutes);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

 app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
};

startServer();
