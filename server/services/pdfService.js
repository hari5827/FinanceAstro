
import { PDFParse } from "pdf-parse";

export const extractPdfText = async (buffer) => {
  if (!buffer || buffer.length === 0) {
    throw new Error("Empty PDF file.");
  }

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();

    const extractedText = result.text
      .replace(/\s+/g, " ")
      .trim();

    if (!extractedText) {
      throw new Error(
        "No readable text found. The PDF may be scanned or image-based."
      );
    }

    return extractedText;
  } finally {
    await parser.destroy();
  }
};
