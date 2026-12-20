
import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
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

    summary: {
      type: String,
      required: true,
    },

    recommendations: [
      {
        title: {
          type: String,
          required: true,
        },

        priority: {
          type: String,
          enum: ["high", "medium", "low"],
          required: true,
        },

        explanation: {
          type: String,
          required: true,
        },

        actions: [{
          type: String,
        }],
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Recommendation = mongoose.model(
  "Recommendation",
  recommendationSchema
);

export default Recommendation;
