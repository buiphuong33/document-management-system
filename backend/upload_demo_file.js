const fs = require("fs");
const path = require("path");
const FormData = require("form-data");
const axios = require("axios");

// ===== CẤU HÌNH =====
const API_URL = "http://localhost:3000/api";
const DEMO_FOLDER = path.join(__dirname, "uploads/demo");

// ===== HÀM LẤY TOKEN =====
async function getToken() {
  try {
    console.log("🔑 Đang đăng nhập...");
    const response = await axios.post(`${API_URL}/auth/login`, {
      username: "admin",
      password: "admin123",
    });
    console.log("✅ Đăng nhập thành công");
    return response.data.data.token;
  } catch (error) {
    console.error(
      "❌ Lỗi đăng nhập:",
      error.response?.data?.message || error.message,
    );
    process.exit(1);
  }
}

// ===== HÀM UPLOAD FILE =====
async function uploadFile(filePath, token, parentId = null) {
  try {
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));

    const fileName = path.basename(filePath);
    const title = path.basename(filePath, path.extname(filePath));

    formData.append("title", title);
    formData.append("description", `File demo: ${fileName}`);
    formData.append("is_public", "false");
    if (parentId) {
      formData.append("parent_id", parentId);
    }

    console.log(`📤 Đang upload: ${fileName}...`);

    const response = await axios.post(`${API_URL}/documents`, formData, {
      headers: {
        ...formData.getHeaders(),
        Authorization: `Bearer ${token}`,
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log(`✅ Upload thành công: ${fileName}`);
    return response.data.data;
  } catch (error) {
    console.error(
      `❌ Lỗi upload ${path.basename(filePath)}:`,
      error.response?.data?.message || error.message,
    );
    return null;
  }
}

// ===== MAIN =====
async function main() {
  console.log("============================================");
  console.log("📤 Upload demo files lên hệ thống");
  console.log("============================================");
  console.log("");

  // Kiểm tra thư mục demo tồn tại
  if (!fs.existsSync(DEMO_FOLDER)) {
    console.error(`❌ Thư mục demo không tồn tại: ${DEMO_FOLDER}`);
    console.log("📁 Vui lòng tạo thư mục và copy file demo vào đó.");
    process.exit(1);
  }

  // Lấy token
  const token = await getToken();
  console.log("");

  // Upload tất cả file trong thư mục demo
  console.log("📤 Bắt đầu upload file demo...");
  console.log("");

  const files = fs.readdirSync(DEMO_FOLDER);
  let successCount = 0;
  let failCount = 0;

  // ===== CÁC ĐỊNH DẠNG FILE ĐƯỢC PHÉP =====
  const allowedExtensions = [
    ".pdf",
    ".docx",
    ".xlsx",
    ".pptx",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".txt",
    ".csv",
    ".zip",
  ];

  for (const file of files) {
    const filePath = path.join(DEMO_FOLDER, file);
    const stat = fs.statSync(filePath);

    // ===== BỎ QUA FILE .bat VÀ CÁC FILE KHÔNG HỢP LỆ =====
    const ext = path.extname(file).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      console.log(`⏭️ Bỏ qua file không hỗ trợ: ${file}`);
      continue;
    }

    if (stat.isFile()) {
      const result = await uploadFile(filePath, token);
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    }
  }

  console.log("");
  console.log("============================================");
  console.log("✅ Upload hoàn tất!");
  console.log(`📊 Thành công: ${successCount} file`);
  console.log(`❌ Thất bại: ${failCount} file`);
  console.log(`⏭️ Bỏ qua: ${files.length - successCount - failCount} file`);
  console.log("============================================");
}

main();
