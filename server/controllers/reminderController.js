
import mongoose from "mongoose";
import Reminder from "../models/Reminder.js";

// CREATE REMINDER
export const createReminder = async (req, res) => {
  try {
    const { title, description, amount, dueDate } = req.body;

    if (!title?.trim() || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title and due date are required.",
      });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date.",
      });
    }

    if (amount !== undefined && amount !== null &&
        (!Number.isFinite(Number(amount)) || Number(amount) < 0)) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid non-negative number.",
      });
    }

    const reminder = await Reminder.create({
      user: req.user._id,
      title: title.trim(),
      description: description?.trim() || "",
      amount: amount === undefined || amount === null || amount === ""
        ? null
        : Number(amount),
      dueDate: parsedDate,
    });

    return res.status(201).json({
      success: true,
      message: "Reminder created successfully.",
      reminder,
    });
  } catch (error) {
    console.error("Create reminder error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create reminder.",
    });
  }
};

// GET ALL REMINDERS
export const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.user._id,
    }).sort({ dueDate: 1 });

    return res.status(200).json({
      success: true,
      count: reminders.length,
      reminders,
    });
  } catch (error) {
    console.error("Get reminders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reminders.",
    });
  }
};

// GET REMINDER BY ID
export const getReminderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID.",
      });
    }

    const reminder = await Reminder.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found.",
      });
    }

    return res.status(200).json({
      success: true,
      reminder,
    });
  } catch (error) {
    console.error("Get reminder error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reminder.",
    });
  }
};



export const completeReminder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID.",
      });
    }

    const reminder = await Reminder.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        $set: {
          status: "completed",
          completedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder marked as completed.",
      reminder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to complete reminder.",
    });
  }
};



export const deleteReminder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID.",
      });
    }

    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete reminder.",
    });
  }
};
