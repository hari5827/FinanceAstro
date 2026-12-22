
import CreditReport from "../models/CreditReport.js";
import CreditAnalysis from "../models/CreditAnalysis.js";
import Recommendation from "../models/Recommendation.js";
import Reminder from "../models/Reminder.js";

export const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();

    const [
      latestAnalysis,
      totalReports,
      pendingReminders,
      recentReports,
      recentRecommendations,
      upcomingReminders,
    ] = await Promise.all([
      CreditAnalysis.findOne({ user: userId })
        .sort({ analyzedAt: -1 }),

      CreditReport.countDocuments({ user: userId }),

      Reminder.countDocuments({
        user: userId,
        status: "pending",
      }),

      CreditReport.find({ user: userId })
        .select("-reportText")
        .sort({ createdAt: -1 })
        .limit(5),

      Recommendation.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(3),

      Reminder.find({
        user: userId,
        status: "pending",
        dueDate: { $gte: today },
      })
        .sort({ dueDate: 1 })
        .limit(5),
    ]);

    const riskFactors = latestAnalysis?.riskFactors || [];

    const riskLevel = riskFactors.some(
      (factor) => factor.severity === "high"
    )
      ? "high"
      : riskFactors.some(
          (factor) => factor.severity === "medium"
        )
      ? "medium"
      : "low";

    return res.status(200).json({
      success: true,
      dashboard: {
        creditOverview: {
          creditScore: latestAnalysis?.creditScore ?? null,
          utilization: latestAnalysis?.creditUtilization ?? null,
          totalCreditLimit: latestAnalysis?.totalCreditLimit ?? null,
          totalOutstanding: latestAnalysis?.totalOutstanding ?? null,
          riskLevel: latestAnalysis ? riskLevel : null,
          analyzedAt: latestAnalysis?.analyzedAt ?? null,
        },

        statistics: {
          totalReports,
          pendingReminders,
        },

        recentReports,
        recentRecommendations,
        upcomingReminders,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard.",
    });
  }
};
