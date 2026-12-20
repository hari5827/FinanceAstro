
import express from "express";
import { getCreditProgress } from "../controllers/progressController.js";
import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getCreditProgress);

export default router;
