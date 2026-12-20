
import mongoose from "mongoose";
import CreditReport from "../models/CreditReport.js";
import CreditAnalysis from "../models/CreditAnalysis.js";
import { analyzeAndSaveReport } from "../services/creditAnalysisService.js";

const getRiskLevel = (riskFactors = []) => {
  if (riskFactors.some((factor) => factor.severity === "high")) {
    return "high";
  }

  if (riskFactors.some((factor) => factor.severity === "medium")) {
    return "medium";
  }

  return "low";
};

// POST: Analyze and save a credit report
export const analyzeReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    if (!mongoose.isValidObjectId(reportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const result = await analyzeAndSaveReport(reportId, req.user._id);

    return res.status(200).json({
      success: true,
      message: "Credit report analyzed successfully.",
      analysis: result.analysis,
      riskLevel: result.riskLevel,
    });
  } catch (error) {
    if (error.message === "REPORT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Credit report not found.",
      });
    }

    console.error("Analysis error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze credit report.",
    });
  }
};

// GET: Retrieve previously saved analysis
export const getReportAnalysis = async (req, res) => {
  try {
    const { reportId } = req.params;

    if (!mongoose.isValidObjectId(reportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await CreditReport.findOne({
      _id: reportId,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Credit report not found.",
      });
    }

    const analysis = await CreditAnalysis.findOne({
      report: reportId,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(200).json({
        success: true,
        analyzed: false,
        analysis: null,
        riskLevel: null,
      });
    }

    return res.status(200).json({
      success: true,
      analyzed: true,
      analysis,
      riskLevel: getRiskLevel(analysis.riskFactors),
    });
  } catch (error) {
    console.error("Fetch analysis error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch credit analysis.",
    });
  }
};