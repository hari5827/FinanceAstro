
import CreditProgress from "../models/CreditProgress.js";

export const getCreditProgress = async (req, res) => {
  try {
    const userId = req.user._id;

    const history = await CreditProgress.find({ user: userId })
      .sort({ recordedAt: 1 })
      .select(
        "creditScore utilization totalCreditLimit totalOutstanding recordedAt"
      );

    if (history.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No credit progress history available.",
        progress: {
          history: [],
          latestScore: null,
          previousScore: null,
          scoreChange: null,
        },
      });
    }

    const latest = history[history.length - 1];
    const previous =
      history.length > 1 ? history[history.length - 2] : null;

    const scoreChange =
  previous &&
  latest.creditScore !== null &&
  previous.creditScore !== null
    ? latest.creditScore - previous.creditScore
    : null;

    return res.status(200).json({
      success: true,
      progress: {
        history,
        latestScore: latest.creditScore,
        previousScore: previous?.creditScore ?? null,
        scoreChange,
      },
    });
  } catch (error) {
    console.error("Credit progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch credit progress.",
    });
  }
};
