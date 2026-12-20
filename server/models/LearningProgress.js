import mongoose from "mongoose";

const learningProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    completedLessonIds: {
      type: [Number],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const LearningProgress = mongoose.model(
  "LearningProgress",
  learningProgressSchema
);

export default LearningProgress;