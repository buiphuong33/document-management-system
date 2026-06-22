const jwt = require("jsonwebtoken");
const { User } = require("../models");

// Middleware xác thực JWT
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Vui lòng đăng nhập để tiếp tục",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: {
        exclude: ["password_hash"],
      },
      include: ["unit"],
    });

    if (!user) {
      throw new Error("Người dùng không tồn tại");
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: "Tài khoản đã bị khóa",
      });
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Token không hợp lệ hoặc đã hết hạn",
      error: error.message,
    });
  }
};

// Middleware kiểm tra vai trò
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Chưa xác thực người dùng",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền thực hiện hành động này",
        required: allowedRoles,
        current: req.user.role,
      });
    }

    next();
  };
};

// Middleware kiểm tra quyền trên document
const checkDocumentPermission = (requiredPermission = "VIEW") => {
  return async (req, res, next) => {
    try {
      const documentId = req.params.id || req.params.documentId;
      const { Document, DocumentShare } = require("../models");

      const document = await Document.findByPk(documentId);
      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy tài liệu",
        });
      }

      req.document = document;

      // System Admin có toàn quyền
      if (req.user.role === "SYSTEM_ADMIN") {
        return next();
      }

      // Người upload có toàn quyền
      if (document.uploader_id === req.user.id) {
        return next();
      }

      // Tài liệu công khai và người dùng thuộc đơn vị hoặc đơn vị con
      if (document.is_public && document.unit_id) {
        const { Unit } = require("../models");
        const unit = await Unit.findByPk(document.unit_id);
        if (unit && req.user.unit.path.startsWith(unit.path)) {
          return next();
        }
      }

      // Kiểm tra chia sẻ
      if (requiredPermission === "VIEW") {
        const share = await DocumentShare.findOne({
          where: {
            document_id: documentId,
            shared_with_user_id: req.user.id,
            is_active: true,
            [requiredPermission === "EDIT" ? "permission" : ""]:
              requiredPermission,
          },
        });

        if (share) {
          return next();
        }
      }

      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền truy cập tài liệu này",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Lỗi kiểm tra quyền",
        error: error.message,
      });
    }
  };
};

module.exports = {
  authMiddleware,
  checkRole,
  checkDocumentPermission,
};
