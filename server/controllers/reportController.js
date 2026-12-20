

import mongoose from "mongoose";

import CreditReport from "../models/CreditReport.js";
import CreditAnalysis from "../models/CreditAnalysis.js";
import Recommendation from "../models/Recommendation.js";
import CreditProgress from "../models/CreditProgress.js";

import { extractPdfText } from "../services/pdfService.js";

// Upload credit report
export const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file.",
      });
    }

    const reportText = await extractPdfText(req.file.buffer);

    const report = await CreditReport.create({
      user: req.user._id,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      reportText,
    });

    return res.status(201).json({
      success: true,
      message: "Credit report uploaded successfully.",
      report: {
        _id: report._id,
        fileName: report.fileName,
        fileSize: report.fileSize,
        status: report.status,
        createdAt: report.createdAt,
      },
    });
  } catch (error) {
    console.error("Report upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process the credit report.",
    });
  }
};

// Get all reports
export const getReports = async (req, res) => {
  try {
    const reports = await CreditReport.find({
      user: req.user._id,
    })
      .select("-reportText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get reports error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch credit reports.",
    });
  }
};

// Get single report
export const getReportById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await CreditReport.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).select("-reportText");

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Credit report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    console.error("Get report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch credit report.",
    });
  }
};

// Delete report and related data
export const deleteReport = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await CreditReport.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Credit report not found.",
      });
    }

    await Promise.all([
      CreditAnalysis.deleteMany({
        report: report._id,
        user: req.user._id,
      }),

      Recommendation.deleteMany({
        report: report._id,
        user: req.user._id,
      }),

      CreditProgress.deleteMany({
        report: report._id,
        user: req.user._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Credit report and related data deleted successfully.",
    });
  } catch (error) {
    console.error("Delete report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete credit report.",
    });
  }
};
