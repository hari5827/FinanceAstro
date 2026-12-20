import LearningProgress from "../models/LearningProgress.js";

const VALID_LESSON_IDS = [1, 2, 3, 4, 5, 6, 7, 8];

// GET learning progress
export const getLearningProgress = async (req, res) => {
  try {
    const progress = await LearningProgress.findOne({
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      completedLessonIds: progress?.completedLessonIds || [],
    });
  } catch (error) {
    console.error("Get learning progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch learning progress.",
    });
  }
};

// UPDATE learning progress
export const updateLearningProgress = async (req, res) => {
  try {
    const { completedLessonIds } = req.body;

    if (!Array.isArray(completedLessonIds)) {
      return res.status(400).json({
        success: false,
        message: "Completed lesson IDs must be an array.",
      });
    }

    const validIds = [
      ...new Set(completedLessonIds),
    ];

    const hasInvalidIds = validIds.some(
      (id) =>
        !Number.isInteger(id) ||
        !VALID_LESSON_IDS.includes(id)
    );

    if (hasInvalidIds) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson IDs provided.",
      });
    }

    const progress = await LearningProgress.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          completedLessonIds: validIds,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Learning progress saved successfully.",
      completedLessonIds: progress.completedLessonIds,
    });
  } catch (error) {
    console.error("Update learning progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save learning progress.",
    });
  }
};