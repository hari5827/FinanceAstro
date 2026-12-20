
import express from "express";

import {
  createReminder,
  getReminders,
  getReminderById,
  completeReminder,
  deleteReminder,
} from "../controllers/reminderController.js";

import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

// Create reminder
router.post("/", protect, createReminder);

// Get all reminders
router.get("/", protect, getReminders);

// Get single reminder
router.get("/:id", protect, getReminderById);

// Mark reminder as completed
router.patch("/:id/complete", protect, completeReminder);

// Delete reminder
router.delete("/:id", protect, deleteReminder);

export default router;
