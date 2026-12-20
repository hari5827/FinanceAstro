import express from "express";
import protect from "../middlewares/authMiddleware.js";
import {
  analyzeReport,
  getReportAnalysis,
} from "../controllers/analysisController.js";

const router = express.Router();

router.post("/:reportId", protect, analyzeReport);
router.get("/:reportId", protect, getReportAnalysis);

export default router;