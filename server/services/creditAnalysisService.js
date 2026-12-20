
import CreditReport from "../models/CreditReport.js";
import CreditAnalysis from "../models/CreditAnalysis.js";
import CreditProgress from "../models/CreditProgress.js";
import { parseCreditReport } from "./creditReportParser.js";
import { analyzeCreditRisk } from "./creditRiskService.js";

export const analyzeAndSaveReport = async (reportId, userId) => {
  // 1. Find report belonging to the logged-in user
  const report = await CreditReport.findOne({
    _id: reportId,
    user: userId,
  });

  if (!report) {
    throw new Error("REPORT_NOT_FOUND");
  }

  // 2. Extract structured information
  const parsedData = parseCreditReport(report.reportText);

  // 3. Detect risk factors
  const riskAnalysis = analyzeCreditRisk(parsedData);

  // 4. Save or update analysis
  const analysis = await CreditAnalysis.findOneAndUpdate(
    {
      report: report._id,
      user: userId,
    },
    {
      $set: {
        user: userId,
        report: report._id,
        creditScore: parsedData.creditScore,
        creditUtilization: parsedData.creditUtilization,
        totalCreditLimit: parsedData.totalCreditLimit,
        totalOutstanding: parsedData.totalOutstanding,
        paymentHistory: parsedData.paymentHistory,
        recentEnquiries: parsedData.recentEnquiries,
        riskFactors: riskAnalysis.riskFactors,
        analyzedAt: new Date(),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  await CreditProgress.findOneAndUpdate(
  {
    user: userId,
    report: report._id,
  },
  {
    $set: {
      analysis: analysis._id,
      creditScore: analysis.creditScore,
      utilization: analysis.creditUtilization,
      totalCreditLimit: analysis.totalCreditLimit,
      totalOutstanding: analysis.totalOutstanding,
      recordedAt: new Date(),
    },
  },
  {
    new: true,
    upsert: true,
    runValidators: true,
  }
);

  // 5. Update report status
  report.status = "analyzed";
  await report.save();

  return {
    analysis,
    riskLevel: riskAnalysis.riskLevel,
  };
};
