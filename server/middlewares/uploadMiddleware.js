
import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype !== "application/pdf") {
    return cb(new Error("Only PDF files are allowed."));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
});

// Verify actual PDF signature after Multer receives the file
export const validatePDFContent = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a PDF file.",
    });
  }

  const signature = req.file.buffer.subarray(0, 5).toString();

  if (signature !== "%PDF-") {
    return res.status(400).json({
      success: false,
      message: "Invalid PDF file content.",
    });
  }

  next();
};

export default upload;
