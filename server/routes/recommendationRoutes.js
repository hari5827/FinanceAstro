
import express from "express";
import protect from "../middlewares/authMiddleware.js";

import {
  generateRecommendations,
    getRecommendations,
} from "../controllers/recommendationController.js";

const router = express.Router();

router.post(
  "/:reportId/generate",
  protect,
  generateRecommendations
);
router.get("/", protect, getRecommendations);

export default router;
