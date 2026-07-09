const { User } = require("../models");
const { Op } = require("sequelize");

// Thêm logger đơn giản
const logger = {
  info: (msg, data = null) => {
    console.log(`[INFO] ${msg}`, data ? JSON.stringify(data, null, 2) : "");
  },
  debug: (msg, data = null) => {
    console.log(`[DEBUG] ${msg}`, data ? JSON.stringify(data, null, 2) : "");
  },
  warn: (msg, data = null) => {
    console.warn(`[WARN] ${msg}`, data ? JSON.stringify(data, null, 2) : "");
  },
  error: (msg, error = null) => {
    console.error(`[ERROR] ${msg}`, error ? error : "");
  },
};

const getUsersForShare = async (req, res) => {
  try {
    const { search } = req.query;
    const userId = req.userId;

    logger.info(`Getting users for share`, { userId, search });

    let where = {
      id: { [Op.ne]: userId },
      is_active: true,
    };

    if (search) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${search}%` } },
        { full_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const users = await User.findAll({
      where,
      attributes: ["id", "username", "full_name", "email"],
      limit: 50,
      order: [["full_name", "ASC"]],
    });

    logger.info(`Found ${users.length} users for share`);

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    logger.error("Get users for share error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi lấy danh sách user",
      error: error.message,
    });
  }
};

// ===== HÀM CHUYỂN ĐỔI DỮ LIỆU AN TOÀN =====
const safeParseNumber = (value, defaultValue = 0) => {
  if (value === null || value === undefined) return defaultValue;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
};

const getStorageInfo = async (req, res) => {
  try {
    const userId = req.userId;

    logger.info(`📊 Get storage info for user ID: ${userId}`);

    // Lấy thông tin user
    const user = await User.findByPk(userId, {
      attributes: ["storage_quota", "used_storage"],
    });

    if (!user) {
      logger.warn(`User ${userId} not found when getting storage info`);
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy user",
      });
    }

    // LOG raw data
    logger.debug(`Raw data from database for user ${userId}:`, {
      storage_quota: user.storage_quota,
      used_storage: user.used_storage,
      type_of_quota: typeof user.storage_quota,
      type_of_used: typeof user.used_storage,
    });

    // ===== QUAN TRỌNG: Parse dữ liệu an toàn =====
    const DEFAULT_QUOTA = 10737418240; // 10GB

    // Sử dụng hàm parse an toàn
    let quota = safeParseNumber(user.storage_quota, DEFAULT_QUOTA);
    let used = safeParseNumber(user.used_storage, 0);

    // ===== KIỂM TRA VÀ SỬA DỮ LIỆU BỊ LỖI =====
    // Nếu used_storage quá lớn (không hợp lý), tính lại từ documents
    const MAX_REASONABLE_STORAGE = 1099511627776; // 1TB
    if (used > MAX_REASONABLE_STORAGE) {
      logger.warn(
        `⚠️ used_storage (${used}) is abnormally large! Recalculating from documents...`,
      );

      // Tính lại used_storage từ bảng documents
      const { Document } = require("../models");
      const result = await Document.sum("file_size", {
        where: {
          uploader_id: userId,
          deleted_at: null,
          is_folder: false,
        },
      });

      used = result || 0;
      logger.info(
        `✅ Recalculated used_storage: ${used} bytes (${(used / 1024 / 1024 / 1024).toFixed(2)} GB)`,
      );

      // Cập nhật lại giá trị đúng vào database
      await User.update({ used_storage: used }, { where: { id: userId } });
      logger.info(`✅ Updated used_storage in database for user ${userId}`);
    }

    // Đảm bảo quota hợp lý (tối thiểu 1MB)
    if (quota < 1048576) {
      // 1MB
      logger.warn(`⚠️ quota (${quota}) is too small, using default`);
      quota = DEFAULT_QUOTA;
    }

    // Format dữ liệu
    const available = Math.max(0, quota - used);
    const usedPercent = quota > 0 ? Math.min(100, (used / quota) * 100) : 0;

    const storageInfo = {
      quota: quota,
      used: used,
      available: available,
      usedPercent: usedPercent,
      quotaInMB: (quota / 1024 / 1024).toFixed(2),
      usedInMB: (used / 1024 / 1024).toFixed(2),
      availableInMB: (available / 1024 / 1024).toFixed(2),
      quotaInGB: (quota / 1024 / 1024 / 1024).toFixed(2),
      usedInGB: (used / 1024 / 1024 / 1024).toFixed(2),
    };

    logger.info(`✅ Storage info for user ${userId}:`, {
      quota: storageInfo.quota,
      used: storageInfo.used,
      available: storageInfo.available,
      usedPercent: storageInfo.usedPercent.toFixed(2) + "%",
      quotaInGB: storageInfo.quotaInGB + " GB",
      usedInGB: storageInfo.usedInGB + " GB",
    });

    if (usedPercent > 90) {
      logger.warn(`⚠️ User ${userId} is near storage limit!`, {
        usedPercent: usedPercent.toFixed(2) + "%",
        used: used,
        quota: quota,
      });
    }

    if (used > quota) {
      logger.warn(`🚨 User ${userId} has EXCEEDED storage quota!`, {
        used: used,
        quota: quota,
        exceeded: used - quota,
        exceededInGB: ((used - quota) / 1024 / 1024 / 1024).toFixed(2) + " GB",
      });
    }

    logger.debug(`Response data for user ${userId}:`, storageInfo);

    res.json({
      success: true,
      data: storageInfo,
    });
  } catch (error) {
    logger.error("❌ Get storage info error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi lấy thông tin dung lượng",
      error: error.message,
    });
  }
};

module.exports = { getUsersForShare, getStorageInfo };
