
import express from "express";
import {
  register,
  login,
  logout,
  getMe,
} from "../controllers/authController.js";
import {
  registerSchema,
  loginSchema,
} from "../utils/validators.js";
import protect from "../middlewares/authMiddleware.js";
import { authLimiter } from "../middlewares/rateLimitMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
const router = express.Router();

router.post("/register", authLimiter,validate(registerSchema), register);
router.post("/login",authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getMe);

export default router;
