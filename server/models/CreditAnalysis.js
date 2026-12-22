
import mongoose from "mongoose";

const creditAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CreditReport",
      required: true,
      unique: true,
    },

    creditScore: { type: Number, default: null },
    creditUtilization: { type: Number, default: null },

    // Active revolving credit facilities only.
    totalCreditLimit: { type: Number, default: null },

    totalCreditCardOutstanding: {
      type: Number,
      default: null,
    },

    eligibleCreditAccounts: {
      type: Number,
      default: 0,
    },

    totalSanctioned: { type: Number, default: null },
    totalOutstanding: { type: Number, default: null },
    totalOverdue: { type: Number, default: null },

    overdueAccounts: { type: Number, default: null },
    writtenOffAccounts: { type: Number, default: null },
    settledAccounts: { type: Number, default: null },

    paymentHistory: {
      onTimePayments: { type: Number, default: null },
      latePayments: { type: Number, default: null },
      missedPayments: { type: Number, default: null },
    },

    recentEnquiries: { type: Number, default: null },

    riskFactors: [
      {
        title: String,
        severity: {
          type: String,
          enum: ["low", "medium", "high"],
        },
        description: String,
      },
    ],

    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const CreditAnalysis = mongoose.model(
  "CreditAnalysis",
  creditAnalysisSchema
);

export default CreditAnalysis;
