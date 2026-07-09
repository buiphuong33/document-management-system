const { sequelize, User } = require("./src/models");
const bcrypt = require("bcryptjs");

async function testLogin() {
  try {
    await sequelize.authenticate();
    console.log("✅ Kết nối database thành công");

    // Tìm user admin
    const user = await User.findOne({
      where: { username: "admin" },
    });

    if (!user) {
      console.log("❌ Không tìm thấy user admin");
      return;
    }

    console.log("📋 Thông tin user:");
    console.log("  ID:", user.id);
    console.log("  Username:", user.username);
    console.log("  Role:", user.role);
    console.log("  Is Active:", user.is_active);
    console.log("  Password Hash:", user.password_hash);
    console.log("  Password Hash Length:", user.password_hash?.length);

    // Test mật khẩu
    const testPassword = "admin123";
    const isValid = await bcrypt.compare(testPassword, user.password_hash);
    console.log("\n🔑 Kiểm tra mật khẩu:");
    console.log("  Password:", testPassword);
    console.log("  Kết quả:", isValid ? "✅ ĐÚNG" : "❌ SAI");

    // Nếu sai, tạo hash mới
    if (!isValid) {
      const salt = await bcrypt.genSalt(10);
      const newHash = await bcrypt.hash(testPassword, salt);
      console.log("\n📝 Hash mới cho admin123:");
      console.log("  Hash:", newHash);
      console.log("\n  Chạy lệnh SQL để cập nhật:");
      console.log(
        `  UPDATE users SET password_hash = '${newHash}' WHERE username = 'admin';`,
      );
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
}

testLogin();
