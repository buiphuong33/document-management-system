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

// ===== HÀM FIX ENCODING =====
const fixEncoding = (str) => {
    if (!str) return '';
    try {
        return Buffer.from(str, 'latin1').toString('utf8');
    } catch (e) {
        return str;
    }
};

// ===== HÀM FIX DỮ LIỆU KHI LẤY RA =====
const fixDocumentData = (doc) => {
    if (!doc) return doc;

    return doc.toJSON ? doc.toJSON() : doc;
};

const fixDocumentArray = (docs) => {
    if (!docs || !Array.isArray(docs)) return docs;
    return docs.map(doc => fixDocumentData(doc));
};

// 1. Upload tài liệu
// 1. Upload tài liệu
const uploadDocument = async (req, res) => {
    try {
        const {
            title,
            description,
            is_public,
            unit_id,
            parent_id
        } = req.body;
        const userId = req.userId;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng chọn file để upload'
            });
        }

        // ===== FIX ENCODING =====
        const fixedFileName = fixEncoding(req.file.originalname);
        let fixedTitle = title || fixedFileName;
        let fixedDescription = description || '';

        // Kiểm tra nếu là tài liệu công khai
        if (is_public === 'true' || is_public === true) {
            if (!unit_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Tài liệu công khai cần chỉ định đơn vị'
                });
            }

            if (req.user.role !== 'SYSTEM_ADMIN' && req.user.role !== 'UNIT_ADMIN') {
                return res.status(403).json({
                    success: false,
                    message: 'Chỉ Unit Admin mới được upload tài liệu công khai'
                });
            }

            const unit = await Unit.findByPk(unit_id);
            if (!unit) {
                return res.status(400).json({
                    success: false,
                    message: 'Đơn vị không tồn tại'
                });
            }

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

        if (parent_id) {
            const parent = await Document.findOne({
                where: {
                    id: parent_id,
                    is_folder: true,
                    uploader_id: userId
                }
            });
            if (!parent) {
                return res.status(400).json({
                    success: false,
                    message: 'Folder cha không tồn tại hoặc bạn không có quyền truy cập'
                });
            }
        }

        // Lưu file
        const uploadDir = path.join(__dirname, '../../uploads');
        const userDir = path.join(uploadDir, String(userId));

        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir, {
                recursive: true
            });
        }

        const tempPath = req.file.path;
        const finalPath = path.join(userDir, req.file.filename);
        fs.renameSync(tempPath, finalPath);

        // Tạo document
        const document = await Document.create({
            title: fixedTitle,
            description: fixedDescription,
            file_name: fixedFileName,
            file_path: `/uploads/${userId}/${req.file.filename}`,
            file_size: req.file.size,
            mime_type: req.file.mimetype,
            file_extension: path.extname(fixedFileName).substring(1),
            is_public: is_public === 'true' || is_public === true,
            is_folder: false,
            uploader_id: userId,
            unit_id: is_public ? unit_id : null,
            parent_id: parent_id || null
        });

        // ===== CẬP NHẬT DUNG LƯỢNG USER =====
        try {
            const user = await User.findByPk(userId);
            if (user) {
                await user.update({
                    used_storage: (user.used_storage || 0) + req.file.size
                });
            }
        } catch (updateError) {
            console.warn('⚠️ Update storage error:', updateError.message);
        }

        // ===== GHI LOG - QUAN TRỌNG: THÊM TRY-CATCH =====
        try {
            await sequelize.models.ActivityLog.create({
                user_id: userId,
                action: 'UPLOAD',
                document_id: document.id,
                details: {
                    file_name: fixedFileName,
                    file_size: req.file.size,
                    is_public: document.is_public
                }
            });
        } catch (logError) {
            console.warn('⚠️ Log error (ignored):', logError.message);
        }

        // ===== RESPONSE =====
        res.status(201).json({
            success: true,
            message: 'Upload tài liệu thành công',
            data: fixDocumentData(document)
        });

    } catch (error) {
        console.error('❌ Upload error:', error);
        console.error('❌ Error stack:', error.stack);

        if (req.file && fs.existsSync(req.file.path)) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (e) {
                console.error('Cannot delete temp file:', e.message);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi upload tài liệu: ' + error.message
        });
    }
};

// 2. Lấy danh sách tài liệu
const getDocuments = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            page = 1,
                limit = 20,
                type = 'all',
                is_important,
                search,
                parent_id
        } = req.query;

        console.log('========================================');
        console.log('📥 GET /documents');
        console.log('📋 Query params:', req.query);
        console.log('📋 parent_id:', parent_id);
        console.log('========================================');

        const offset = (page - 1) * limit;
        let where = {};
        let order = [
            ['created_at', 'DESC']
        ];

        // ===== XÂY DỰNG WHERE THEO TYPE =====
        if (type === 'personal') {
            where.uploader_id = userId;
            where.is_public = false;
        } else if (type === 'public') {
            where.is_public = true;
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
        } else { // 'all'
            where = {
                [Op.or]: [{
                        uploader_id: userId
                    },
                    {
                        is_public: true
                    },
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

        // ===== THÊM FILTER PARENT_ID (QUAN TRỌNG) =====
        // Lọc theo folder cha - Áp dụng cho tất cả type
        if (parent_id === 'null' || parent_id === null || parent_id === '') {
            where.parent_id = null;
            console.log('🔍 Filter: parent_id = null (root)');
        } else if (parent_id) {
            where.parent_id = parseInt(parent_id);
            console.log('🔍 Filter: parent_id =', parseInt(parent_id));
        } else {
            console.log('🔍 No parent_id filter');
        }

        console.log('🔍 Final WHERE:', JSON.stringify(where, null, 2));

        // ===== LỌC THEO TÀI LIỆU QUAN TRỌNG =====
        if (is_important === 'true') {
            where.is_important = true;
        }

        // ===== TÌM KIẾM =====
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

        // ===== LẤY DANH SÁCH =====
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

        // ===== FIX DỮ LIỆU TRƯỚC KHI TRẢ VỀ =====
        const fixedRows = fixDocumentArray(rows);

        res.json({
            success: true,
            data: {
                documents: fixedRows,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Get documents error:', error);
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
            }, {
                model: Unit,
                as: 'unit',
                attributes: ['id', 'name', 'path']
            }]
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        const hasPermission = await checkDocumentViewPermission(userId, document);
        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xem tài liệu này'
            });
        }

        await document.increment('view_count');

        // ===== FIX DỮ LIỆU TRƯỚC KHI TRẢ VỀ =====
        res.json({
            success: true,
            data: fixDocumentData(document)
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy chi tiết tài liệu',
            error: error.message
        });
    }
};

// 4. Cập nhật tài liệu (giữ nguyên, đã có fix)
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

        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền sửa tài liệu này'
            });
        }

        await document.update({
            title: title ? fixEncoding(title) : document.title,
            description: description !== undefined ? fixEncoding(description) : document.description,
            is_important: is_important !== undefined ? is_important : document.is_important
        });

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
            data: fixDocumentData(document)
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

        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xóa tài liệu này'
            });
        }

        // ===== XÓA ACTIVITY LOGS TRƯỚC =====
        try {
            await sequelize.models.ActivityLog.destroy({
                where: {
                    document_id: id
                }
            });
            console.log('✅ Activity logs deleted for document:', id);
        } catch (logDeleteError) {
            console.warn('⚠️ Cannot delete activity logs:', logDeleteError.message);
        }

        // Xóa file vật lý
        const filePath = path.join(__dirname, '../..', document.file_path);
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log('✅ File deleted:', filePath);
            } catch (fileError) {
                console.warn('⚠️ Cannot delete file:', fileError.message);
            }
        }

        // Xóa trong database
        await document.destroy();
        console.log('✅ Document deleted from database:', id);

        // Cập nhật dung lượng user
        try {
            const user = await User.findByPk(userId);
            if (user) {
                await user.update({
                    used_storage: Math.max(0, (user.used_storage || 0) - document.file_size)
                });
            }
        } catch (updateError) {
            console.warn('⚠️ Cannot update storage:', updateError.message);
        }

        res.json({
            success: true,
            message: 'Xóa tài liệu thành công'
        });

    } catch (error) {
        console.error('❌ Delete error:', error);
        console.error('❌ Error stack:', error.stack);

        res.status(500).json({
            success: false,
            message: 'Lỗi xóa tài liệu: ' + error.message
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
    const user = await User.findByPk(userId);
    if (user.role === 'SYSTEM_ADMIN') return true;
    if (document.uploader_id === userId) return true;

    if (document.is_public && document.unit_id) {
        const unit = await Unit.findByPk(document.unit_id);
        const userUnit = await Unit.findByPk(user.unit_id);
        if (unit && userUnit && userUnit.path.startsWith(unit.path)) {
            return true;
        }
    }

    const share = await DocumentShare.findOne({
        where: {
            document_id: document.id,
            shared_with_user_id: userId,
            is_active: true
        }
    });

    return !!share;
};

// ===== THÊM VÀO CUỐI FILE =====

// 7. Tạo folder mới
const createFolder = async (req, res) => {
    try {
        const {
            name,
            parent_id
        } = req.body;
        const userId = req.userId;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên folder'
            });
        }

        // Kiểm tra folder đã tồn tại chưa
        const existingFolder = await Document.findOne({
            where: {
                title: name,
                is_folder: true,
                uploader_id: userId,
                parent_id: parent_id || null
            }
        });

        if (existingFolder) {
            return res.status(400).json({
                success: false,
                message: 'Folder đã tồn tại'
            });
        }

        // Tạo folder
        const folder = await Document.create({
            title: name,
            description: '',
            file_name: '',
            file_path: '',
            file_size: 0,
            mime_type: 'folder',
            file_extension: '',
            is_folder: true,
            is_public: false,
            is_important: false,
            uploader_id: userId,
            parent_id: parent_id || null,
            unit_id: null
        });

        res.status(201).json({
            success: true,
            message: 'Tạo folder thành công',
            data: folder
        });

    } catch (error) {
        console.error('❌ Create folder error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi tạo folder',
            error: error.message
        });
    }
};

// 8. Lấy nội dung folder
const getFolderContents = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            folderId
        } = req.params;

        // Kiểm tra folder tồn tại và thuộc về user
        const folder = await Document.findOne({
            where: {
                id: folderId,
                uploader_id: userId,
                is_folder: true
            }
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy folder'
            });
        }

        // Lấy tất cả file và folder bên trong
        const contents = await Document.findAll({
            where: {
                uploader_id: userId,
                parent_id: folderId // ← CHỈ LẤY FILE TRONG FOLDER NÀY
            },
            order: [
                ['is_folder', 'DESC'],
                ['title', 'ASC']
            ]
        });

        res.json({
            success: true,
            data: contents
        });

    } catch (error) {
        console.error('❌ Get folder contents error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy nội dung folder',
            error: error.message
        });
    }
};

module.exports = {
    uploadDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
    toggleImportant,
    createFolder, // ← THÊM DÒNG NÀY
    getFolderContents
};