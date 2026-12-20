
import CreditAnalysis from "../models/CreditAnalysis.js";
import Recommendation from "../models/Recommendation.js";

import {
  generateCreditRecommendations,
} from "./geminiService.js";

export const generateAndSaveRecommendations = async (
  reportId,
  userId
) => {
  // 1. Find analysis belonging to this user
  const analysis = await CreditAnalysis.findOne({
    report: reportId,
    user: userId,
  });

  if (!analysis) {
    throw new Error("ANALYSIS_NOT_FOUND");
  }

  // 2. Generate AI recommendations
  const aiResult = await generateCreditRecommendations(analysis);

  // 3. Save or update recommendations
  const recommendation = await Recommendation.findOneAndUpdate(
    {
      report: reportId,
      user: userId,
    },
    {
      $set: {
        user: userId,
        report: reportId,
        analysis: analysis._id,
        summary: aiResult.summary,
        recommendations: aiResult.recommendations,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return recommendation;
};
