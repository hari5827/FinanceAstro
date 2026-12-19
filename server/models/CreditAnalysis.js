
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

    creditScore: {
      type: Number,
      default: null,
    },

    creditUtilization: {
      type: Number,
      default: null,
    },

    totalCreditLimit: {
      type: Number,
      default: null,
    },

    totalOutstanding: {
      type: Number,
      default: null,
    },

    paymentHistory: {
      onTimePayments: { type: Number, default: 0 },
      latePayments: { type: Number, default: 0 },
    },

    recentEnquiries: {
      type: Number,
      default: 0,
    },

    riskFactors: [{
      title: String,
      severity: {
        type: String,
        enum: ["low", "medium", "high"],
      },
      description: String,
    }],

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
