import express from "express";

import {
  getLearningProgress,
  updateLearningProgress,
} from "../controllers/learningProgressController.js";

import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getLearningProgress);
router.put("/", protect, updateLearningProgress);

export default router;