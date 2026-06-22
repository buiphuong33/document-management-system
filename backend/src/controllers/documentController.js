const {
    Document,
    User,
    Unit,
    DocumentShare,
    sequelize
} = require('../models');
const fs = require('fs');
const path = require('path');
const {
    Op
} = require('sequelize');

// 1. Upload tài liệu
const uploadDocument = async (req, res) => {
    try {
        const {
            title,
            description,
            is_public,
            unit_id
        } = req.body;
        const userId = req.userId;

        // Kiểm tra file đã upload
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng chọn file để upload'
            });
        }

        // Kiểm tra nếu là tài liệu công khai thì phải có unit_id
        if (is_public === 'true' || is_public === true) {
            if (!unit_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Tài liệu công khai cần chỉ định đơn vị'
                });
            }

            // Kiểm tra user có phải unit admin của đơn vị này không
            if (req.user.role !== 'SYSTEM_ADMIN' && req.user.role !== 'UNIT_ADMIN') {
                return res.status(403).json({
                    success: false,
                    message: 'Chỉ Unit Admin mới được upload tài liệu công khai'
                });
            }

            // Kiểm tra unit_id hợp lệ
            const unit = await Unit.findByPk(unit_id);
            if (!unit) {
                return res.status(400).json({
                    success: false,
                    message: 'Đơn vị không tồn tại'
                });
            }

            // Kiểm tra user có thuộc đơn vị này hoặc đơn vị con không
            if (req.user.role !== 'SYSTEM_ADMIN') {
                const userUnit = await Unit.findByPk(req.user.unit_id);
                if (!unit.path.startsWith(userUnit.path) && req.user.unit_id !== parseInt(unit_id)) {
                    return res.status(403).json({
                        success: false,
                        message: 'Bạn chỉ có thể upload tài liệu công khai cho đơn vị của mình'
                    });
                }
            }
        }

        // Tạo đường dẫn lưu file
        const uploadDir = path.join(__dirname, '../../uploads');
        const userDir = path.join(uploadDir, String(userId));

        // Tạo thư mục nếu chưa tồn tại
        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir, {
                recursive: true
            });
        }

        // Di chuyển file từ temp vào thư mục user
        const tempPath = req.file.path;
        const finalPath = path.join(userDir, req.file.filename);
        fs.renameSync(tempPath, finalPath);

        // Tạo document trong database
        const document = await Document.create({
            title: title || req.file.originalname,
            description: description || '',
            file_name: req.file.originalname,
            file_path: `/uploads/${userId}/${req.file.filename}`,
            file_size: req.file.size,
            mime_type: req.file.mimetype,
            file_extension: path.extname(req.file.originalname).substring(1),
            is_public: is_public === 'true' || is_public === true,
            uploader_id: userId,
            unit_id: is_public ? unit_id : null
        });

        // Cập nhật dung lượng đã dùng của user
        const user = await User.findByPk(userId);
        await user.update({
            used_storage: user.used_storage + req.file.size
        });

        // Ghi log
        await sequelize.models.ActivityLog.create({
            user_id: userId,
            action: 'UPLOAD',
            document_id: document.id,
            details: {
                file_name: req.file.originalname,
                file_size: req.file.size,
                is_public: document.is_public
            }
        });

        res.status(201).json({
            success: true,
            message: 'Upload tài liệu thành công',
            data: document
        });

    } catch (error) {
        // Xóa file tạm nếu có lỗi
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi upload tài liệu',
            error: error.message
        });
    }
};

// 2. Lấy danh sách tài liệu (có phân trang và lọc)
const getDocuments = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            page = 1,
                limit = 20,
                type = 'all', // personal, public, shared, all
                is_important,
                search
        } = req.query;

        const offset = (page - 1) * limit;
        let where = {};
        let order = [
            ['created_at', 'DESC']
        ];

        // Xây dựng điều kiện lọc
        if (type === 'personal') {
            where.uploader_id = userId;
            where.is_public = false;
        } else if (type === 'public') {
            where.is_public = true;
            // User chỉ xem được tài liệu công khai của đơn vị mình và đơn vị con
            const user = await User.findByPk(userId);
            const unit = await Unit.findByPk(user.unit_id);
            const descendantUnits = await Unit.findAll({
                where: {
                    path: {
                        [Op.startsWith]: unit.path
                    }
                },
                attributes: ['id']
            });
            const unitIds = descendantUnits.map(u => u.id);
            where.unit_id = {
                [Op.in]: unitIds
            };
        } else if (type === 'shared') {
            // Tài liệu được chia sẻ cho user
            const sharedDocIds = await DocumentShare.findAll({
                where: {
                    shared_with_user_id: userId,
                    is_active: true
                },
                attributes: ['document_id']
            });
            where.id = {
                [Op.in]: sharedDocIds.map(s => s.document_id)
            };
        } else { // all
            // Lấy tất cả tài liệu user có quyền xem
            where = {
                [Op.or]: [{
                        uploader_id: userId
                    }, // Tài liệu của user
                    {
                        is_public: true
                    }, // Tài liệu công khai
                    {
                        id: {
                            [Op.in]: sequelize.literal(`(
                                SELECT document_id FROM document_shares 
                                WHERE shared_with_user_id = ${userId} AND is_active = true
                            )`)
                        }
                    }
                ]
            };
        }

        // Lọc theo tài liệu quan trọng
        if (is_important === 'true') {
            where.is_important = true;
        }

        // Tìm kiếm theo tên hoặc mô tả
        if (search) {
            where[Op.or] = [{
                    title: {
                        [Op.iLike]: `%${search}%`
                    }
                },
                {
                    description: {
                        [Op.iLike]: `%${search}%`
                    }
                },
                {
                    file_name: {
                        [Op.iLike]: `%${search}%`
                    }
                }
            ];
        }

        // Lấy danh sách tài liệu
        const {
            count,
            rows
        } = await Document.findAndCountAll({
            where,
            include: [{
                    model: User,
                    as: 'uploader',
                    attributes: ['id', 'username', 'full_name']
                },
                {
                    model: Unit,
                    as: 'unit',
                    attributes: ['id', 'name', 'path']
                }
            ],
            order,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: {
                documents: rows,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit)
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách tài liệu',
            error: error.message
        });
    }
};

// 3. Lấy chi tiết tài liệu
const getDocumentById = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const userId = req.userId;

        const document = await Document.findByPk(id, {
            include: [{
                    model: User,
                    as: 'uploader',
                    attributes: ['id', 'username', 'full_name']
                },
                {
                    model: Unit,
                    as: 'unit',
                    attributes: ['id', 'name', 'path']
                }
            ]
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra quyền xem
        const hasPermission = await checkDocumentViewPermission(userId, document);
        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xem tài liệu này'
            });
        }

        // Tăng view count
        await document.increment('view_count');

        res.json({
            success: true,
            data: document
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy chi tiết tài liệu',
            error: error.message
        });
    }
};

// 4. Cập nhật tài liệu
const updateDocument = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const {
            title,
            description,
            is_important
        } = req.body;
        const userId = req.userId;

        const document = await Document.findByPk(id);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra quyền sửa
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền sửa tài liệu này'
            });
        }

        // Cập nhật
        await document.update({
            title: title || document.title,
            description: description !== undefined ? description : document.description,
            is_important: is_important !== undefined ? is_important : document.is_important
        });

        // Ghi log
        await sequelize.models.ActivityLog.create({
            user_id: userId,
            action: 'UPDATE',
            document_id: document.id,
            details: {
                updated_fields: {
                    title,
                    description,
                    is_important
                }
            }
        });

        res.json({
            success: true,
            message: 'Cập nhật tài liệu thành công',
            data: document
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi cập nhật tài liệu',
            error: error.message
        });
    }
};

// 5. Xóa tài liệu
const deleteDocument = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const userId = req.userId;

        const document = await Document.findByPk(id);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra quyền xóa
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xóa tài liệu này'
            });
        }

        // Xóa file vật lý
        const filePath = path.join(__dirname, '../..', document.file_path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Xóa trong database
        await document.destroy();

        // Cập nhật dung lượng user
        const user = await User.findByPk(userId);
        await user.update({
            used_storage: user.used_storage - document.file_size
        });

        // Ghi log
        await sequelize.models.ActivityLog.create({
            user_id: userId,
            action: 'DELETE',
            document_id: document.id,
            details: {
                file_name: document.file_name,
                file_size: document.file_size
            }
        });

        res.json({
            success: true,
            message: 'Xóa tài liệu thành công'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi xóa tài liệu',
            error: error.message
        });
    }
};

// 6. Đánh dấu quan trọng
const toggleImportant = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const userId = req.userId;

        const document = await Document.findByPk(id);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra quyền
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền thay đổi đánh dấu tài liệu này'
            });
        }

        await document.update({
            is_important: !document.is_important
        });

        res.json({
            success: true,
            message: document.is_important ? 'Đã đánh dấu quan trọng' : 'Đã bỏ đánh dấu quan trọng',
            data: {
                is_important: document.is_important
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi thay đổi đánh dấu',
            error: error.message
        });
    }
};

// Hàm hỗ trợ kiểm tra quyền xem
const checkDocumentViewPermission = async (userId, document) => {
    // System admin có toàn quyền
    const user = await User.findByPk(userId);
    if (user.role === 'SYSTEM_ADMIN') return true;

    // Uploader có toàn quyền
    if (document.uploader_id === userId) return true;

    // Tài liệu công khai
    if (document.is_public && document.unit_id) {
        const unit = await Unit.findByPk(document.unit_id);
        const userUnit = await Unit.findByPk(user.unit_id);
        if (unit && userUnit && userUnit.path.startsWith(unit.path)) {
            return true;
        }
    }

    // Tài liệu được chia sẻ
    const share = await DocumentShare.findOne({
        where: {
            document_id: document.id,
            shared_with_user_id: userId,
            is_active: true
        }
    });

    return !!share;
};

module.exports = {
    uploadDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
    toggleImportant
};