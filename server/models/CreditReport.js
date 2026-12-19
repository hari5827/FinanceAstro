
import mongoose from "mongoose";

const creditReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    reportText: {
      type: String,
      required: true,
    },

    reportDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["uploaded", "processing", "analyzed", "failed"],
      default: "uploaded",
    },
  },
  {
    timestamps: true,
  }
);

const CreditReport = mongoose.model(
  "CreditReport",
  creditReportSchema
);

export default CreditReport;
