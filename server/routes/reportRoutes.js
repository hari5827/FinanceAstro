
import express from "express";
import upload, {
  validatePDFContent,
} from "../middlewares/uploadMiddleware.js";
import protect from "../middlewares/authMiddleware.js";
import { uploadReport,getReports,getReportById,deleteReport } from "../controllers/reportController.js";
import { uploadLimiter } from "../middlewares/rateLimitMiddleware.js";
const router = express.Router();

// Upload a credit report (authenticated users only)
router.post(
  "/upload",
  protect,
  uploadLimiter,
  upload.single("report"),
  validatePDFContent,
  uploadReport
);

router.get("/", protect, getReports);
router.get("/:id", protect, getReportById);
router.delete("/:id", protect, deleteReport);
export default router;
