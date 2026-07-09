const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { authMiddleware } = require("../middleware/auth");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// Lấy danh sách user cho chia sẻ
router.get("/share", userController.getUsersForShare);

// ===== THÊM ROUTE LẤY DUNG LƯỢNG =====
router.get("/storage", userController.getStorageInfo);

module.exports = router;
