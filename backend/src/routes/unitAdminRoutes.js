const express = require("express");
const router = express.Router();
const documentController = require("../controllers/documentController");
const { authMiddleware, checkRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Tất cả routes đều cần xác thực và role UNIT_ADMIN hoặc SYSTEM_ADMIN
router.use(authMiddleware);
router.use(checkRole("UNIT_ADMIN", "SYSTEM_ADMIN"));

// Lấy danh sách user trong đơn vị
router.get("/users", documentController.getUnitUsers);

// Upload tài liệu công khai
router.post(
  "/documents/public",
  upload.single("file"),
  documentController.uploadPublicDocument,
);

module.exports = router;
