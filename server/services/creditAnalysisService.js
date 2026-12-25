
import CreditReport from "../models/CreditReport.js";
import CreditAnalysis from "../models/CreditAnalysis.js";
import CreditProgress from "../models/CreditProgress.js";
import { parseCreditReport } from "./creditReportParser.js";
import { analyzeCreditRisk } from "./creditRiskService.js";

export const analyzeAndSaveReport = async (reportId, userId) => {
  const report = await CreditReport.findOne({
    _id: reportId,
    user: userId,
  });

  if (!report) {
    throw new Error("REPORT_NOT_FOUND");
  }

  const parsedData = parseCreditReport(report.reportText);

  const riskAnalysis = analyzeCreditRisk(parsedData);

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
        totalCreditCardOutstanding:
          parsedData.totalCreditCardOutstanding,
        eligibleCreditAccounts: parsedData.eligibleCreditAccounts,

        totalSanctioned: parsedData.totalSanctioned,
        totalOutstanding: parsedData.totalOutstanding,
        totalOverdue: parsedData.totalOverdue,

        overdueAccounts: parsedData.overdueAccounts,
        writtenOffAccounts: parsedData.writtenOffAccounts,
        settledAccounts: parsedData.settledAccounts,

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
      },
      $setOnInsert: {
        recordedAt: new Date(),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  report.status = "analyzed";
  await report.save();

  return {
    analysis,
    riskLevel: riskAnalysis.riskLevel,
  };
};
