import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const aiSchema = z.object({
  summary: z.string().min(1),
  recommendations: z
    .array(
      z.object({
        title: z.string().min(1),
        priority: z.enum(["high", "medium", "low"]),
        explanation: z.string().min(1),
        actions: z.array(z.string()),
      })
    )
    .max(3),
});

export const generateCreditRecommendations = async (analysis) => {
  if (!analysis) {
    throw new Error("Analysis data is required.");
  }

  const prompt = `
You are a credit health education assistant for FinanceAstro, an Indian
credit health platform.

Analyze the following verified credit report metrics and risk factors.

DATA:
${JSON.stringify({
  creditScore: analysis.creditScore,
  creditUtilization: analysis.creditUtilization,
  totalCreditLimit: analysis.totalCreditLimit,
  totalCreditCardOutstanding: analysis.totalCreditCardOutstanding,
  totalOutstandingAllLoans: analysis.totalOutstanding,
  paymentHistory: analysis.paymentHistory,
  recentEnquiries: analysis.recentEnquiries,
  riskFactors: analysis.riskFactors,
})}

RULES:
1. Use only the supplied information.
2. Never invent missing values.
3. Do not calculate or predict a credit score.
4. Explain detected risks in simple language.
5. Give practical, realistic actions.
6. Never guarantee credit score improvement.
7. Do not recommend unnecessary loans or credit cards.
8. If information is missing, mention that it is unavailable.

Return ONLY valid JSON in this format:

{
  "summary": "Short explanation of the credit health findings",
  "recommendations": [
    {
      "title": "Recommendation title",
      "priority": "high",
      "explanation": "Why this action matters",
      "actions": [
        "Practical action 1",
        "Practical action 2"
      ]
    }
  ]
}

Priority must be high, medium, or low.
Generate at most 3 recommendations.
`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      maxOutputTokens: 700,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  const checked = aiSchema.safeParse(result);

  if (!checked.success) {
    throw new Error("Gemini returned an unexpected response structure.");
  }

  return checked.data;
};