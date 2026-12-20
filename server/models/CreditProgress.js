
import mongoose from "mongoose";

const creditProgressSchema = new mongoose.Schema(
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
    },

    analysis: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CreditAnalysis",
      required: true,
    },

    creditScore: {
      type: Number,
      default: null,
    },

    utilization: {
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

    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

creditProgressSchema.index({ user: 1, recordedAt: -1 });

const CreditProgress = mongoose.model(
  "CreditProgress",
  creditProgressSchema
);

export default CreditProgress;
