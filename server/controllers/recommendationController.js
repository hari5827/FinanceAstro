
import mongoose from "mongoose";
import {
  generateAndSaveRecommendations,
} from "../services/recommendationService.js";
import Recommendation from "../models/Recommendation.js";

export const generateRecommendations = async (req, res) => {
  try {
    const { reportId } = req.params;

    if (!mongoose.isValidObjectId(reportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const recommendation =
      await generateAndSaveRecommendations(
        reportId,
        req.user._id
      );

    return res.status(200).json({
      success: true,
      message: "Recommendations generated successfully.",
      recommendation,
    });

  } catch (error) {
    if (error.message === "ANALYSIS_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Please analyze the credit report first.",
      });
    }

    console.error("Recommendation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate recommendations.",
    });
  }
};

export const getRecommendations = async (req, res) => {
  try {
    const recommendations = await Recommendation.find({
      user: req.user._id,
    })
      .populate("report", "fileName status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: recommendations.length,
      recommendations,
    });

  } catch (error) {
    console.error("Get recommendations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch recommendations.",
    });
  }
};