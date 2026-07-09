const fs = require("fs");
const path = require("path");
const poppler = require("pdf-poppler");

const THUMBNAIL_DIR = path.join(__dirname, "../../uploads/thumbs");
const THUMBNAIL_WIDTH = 300;

if (!fs.existsSync(THUMBNAIL_DIR)) {
  fs.mkdirSync(THUMBNAIL_DIR, { recursive: true });
}

/**
 * Tạo thumbnail từ PDF bằng pdf-poppler
 */
const generateThumbnail = async (pdfPath, outputName) => {
  try {
    const outputBaseName = outputName.replace(".png", "");

    const options = {
      format: "png",
      out_dir: THUMBNAIL_DIR,
      out_prefix: outputBaseName,
      page: 1,
      scale: THUMBNAIL_WIDTH,
    };

    console.log("📄 Generating thumbnail for:", pdfPath);
    await poppler.convert(pdfPath, options);

    const generatedFile = path.join(THUMBNAIL_DIR, `${outputBaseName}-1.png`);
    const finalFile = path.join(THUMBNAIL_DIR, outputName);

    if (fs.existsSync(generatedFile)) {
      fs.renameSync(generatedFile, finalFile);
      console.log("✅ Thumbnail created:", finalFile);
      return `/uploads/thumbs/${outputName}`;
    }

    return null;
  } catch (error) {
    console.error("❌ Thumbnail error:", error.message);
    return null;
  }
};

const generateThumbnailForFile = async (filePath, fileType, fileName) => {
  try {
    const ext = path.extname(fileName).toLowerCase();
    const uuid = require("uuid").v4();
    const outputName = `${uuid}.png`;

    // ===== ẢNH =====
    if (
      [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp", ".bmp"].includes(ext)
    ) {
      const outputPath = path.join(THUMBNAIL_DIR, outputName);
      fs.copyFileSync(filePath, outputPath);
      return `/uploads/thumbs/${outputName}`;
    }

    // ===== PDF =====
    if (ext === ".pdf") {
      return await generateThumbnail(filePath, outputName);
    }

    return null;
  } catch (error) {
    console.error("❌ Generate thumbnail error:", error.message);
    return null;
  }
};

module.exports = { generateThumbnailForFile };
