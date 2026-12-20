import dotenv from "dotenv";

dotenv.config();

const { generateCreditRecommendations } =
  await import("./services/geminiService.js");

const sampleAnalysis = {
  creditScore: 742,
  creditUtilization: 27,
  totalCreditLimit: 200000,
  totalOutstanding: 54000,

  paymentHistory: {
    onTimePayments: 11,
    latePayments: 1,
  },

  recentEnquiries: 2,

  riskFactors: [
    {
      title: "Late payment detected",
      severity: "high",
      description: "One late payment was detected.",
    },
  ],
};

try {
  const result = await generateCreditRecommendations(sampleAnalysis);

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Gemini test failed:", error.message);
}
