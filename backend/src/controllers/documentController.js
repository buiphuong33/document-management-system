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

const {
    generateThumbnailForFile
} = require('../services/thumbnailService');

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

        // ===== KIỂM TRA DUNG LƯỢNG USER =====
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        const fileSize = req.file.size || 0;
        const newUsedStorage = (user.used_storage || 0) + fileSize;

        // Kiểm tra quota
        if (newUsedStorage > (user.storage_quota || 10737418240)) {
            return res.status(400).json({
                success: false,
                message: 'Dung lượng lưu trữ đã vượt quá hạn mức. Vui lòng xóa bớt file cũ để tiếp tục upload.'
            });
        }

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

        // ===== TẠO THUMBNAIL (BỎ QUA NẾU LỖI) =====
        let thumbPath = null;
        try {
            const fileType = req.file.mimetype;
            const fileName = req.file.originalname;
            thumbPath = await generateThumbnailForFile(finalPath, fileType, fileName);
        } catch (thumbError) {
            console.warn('⚠️ Thumbnail generation failed (ignored):', thumbError.message);
            // Vẫn tiếp tục upload, thumbnail không bắt buộc
        }

        // Tạo document
        const document = await Document.create({
            title: fixedTitle,
            description: fixedDescription,
            file_name: fixedFileName,
            file_path: `/uploads/${userId}/${req.file.filename}`,
            thumb_path: thumbPath,
            file_size: fileSize,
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
            if (fileSize > 0) {
                await user.update({
                    used_storage: newUsedStorage
                });
                console.log(`✅ Updated storage for user ${userId}: ${newUsedStorage} bytes`);
            }
        } catch (updateError) {
            console.warn('⚠️ Update storage error:', updateError.message);
            // Không throw lỗi, vẫn tiếp tục
        }

        // ===== GHI LOG =====
        try {
            await sequelize.models.ActivityLog.create({
                user_id: userId,
                action: 'UPLOAD',
                document_id: document.id,
                details: {
                    file_name: fixedFileName,
                    file_size: fileSize,
                    is_public: document.is_public,
                    thumb_created: !!thumbPath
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

        // Xóa file tạm nếu có lỗi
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
        } catch (logError) {
            console.warn('⚠️ Cannot delete activity logs:', logError.message);
        }

        // ===== SOFT DELETE =====
        await document.destroy();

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
            message: 'Đã chuyển vào thùng rác'
        });

    } catch (error) {
        console.error('❌ Delete error:', error);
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

// 9. Chia sẻ tài liệu
const shareDocument = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const {
            shared_with_user_id,
            permission
        } = req.body;
        const userId = req.userId;

        // Kiểm tra tài liệu tồn tại
        const document = await Document.findByPk(id);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra quyền: chỉ chủ sở hữu hoặc admin mới được chia sẻ
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền chia sẻ tài liệu này'
            });
        }

        // Kiểm tra người được chia sẻ tồn tại
        const targetUser = await User.findByPk(shared_with_user_id);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'Người dùng không tồn tại'
            });
        }

        // Không cho chia sẻ cho chính mình
        if (shared_with_user_id === userId) {
            return res.status(400).json({
                success: false,
                message: 'Không thể chia sẻ tài liệu cho chính mình'
            });
        }

        // Kiểm tra đã chia sẻ chưa
        const existingShare = await DocumentShare.findOne({
            where: {
                document_id: id,
                shared_with_user_id: shared_with_user_id,
                is_active: true
            }
        });

        if (existingShare) {
            // Cập nhật quyền nếu đã chia sẻ
            await existingShare.update({
                permission: permission || 'VIEW'
            });
            return res.json({
                success: true,
                message: 'Cập nhật quyền chia sẻ thành công',
                data: existingShare
            });
        }

        // Tạo chia sẻ mới
        const share = await DocumentShare.create({
            document_id: id,
            shared_with_user_id: shared_with_user_id,
            shared_by_user_id: userId,
            permission: permission || 'VIEW',
            is_active: true
        });

        // Ghi log
        try {
            await sequelize.models.ActivityLog.create({
                user_id: userId,
                action: 'SHARE',
                document_id: document.id,
                details: {
                    shared_with: targetUser.username,
                    permission: permission || 'VIEW'
                }
            });
        } catch (logError) {
            console.warn('⚠️ Log error (ignored):', logError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Chia sẻ tài liệu thành công',
            data: share
        });

    } catch (error) {
        console.error('❌ Share document error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi chia sẻ tài liệu',
            error: error.message
        });
    }
};

// 10. Lấy danh sách người được chia sẻ
const getSharedUsers = async (req, res) => {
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

        // Kiểm tra quyền: chỉ chủ sở hữu hoặc admin mới xem được
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xem danh sách chia sẻ'
            });
        }

        const shares = await DocumentShare.findAll({
            where: {
                document_id: id,
                is_active: true
            },
            include: [{
                model: User,
                as: 'sharedWithUser',
                attributes: ['id', 'username', 'full_name', 'email']
            }]
        });

        res.json({
            success: true,
            data: shares
        });

    } catch (error) {
        console.error('❌ Get shared users error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách chia sẻ',
            error: error.message
        });
    }
};

// 11. Hủy chia sẻ
const removeShare = async (req, res) => {
    try {
        const {
            id,
            userId: sharedWithUserId
        } = req.params;
        const userId = req.userId;

        const share = await DocumentShare.findOne({
            where: {
                document_id: id,
                shared_with_user_id: sharedWithUserId,
                is_active: true
            }
        });

        if (!share) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy chia sẻ'
            });
        }

        // Kiểm tra quyền: chủ sở hữu hoặc admin mới được xóa
        const document = await Document.findByPk(id);
        if (document.uploader_id !== userId && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền hủy chia sẻ này'
            });
        }

        await share.update({
            is_active: false
        });

        res.json({
            success: true,
            message: 'Hủy chia sẻ thành công'
        });

    } catch (error) {
        console.error('❌ Remove share error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi hủy chia sẻ',
            error: error.message
        });
    }
};

// 12. Lấy danh sách file đã chia sẻ và được chia sẻ
const getSharedDocuments = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            type = 'all'
        } = req.query; // 'by-me', 'with-me', 'all'

        let where = {};
        let include = [];

        // ===== FILE TÔI ĐÃ CHIA SẺ =====
        if (type === 'by-me' || type === 'all') {
            // Lấy tất cả file mà user đã chia sẻ cho người khác
            const sharedDocIds = await DocumentShare.findAll({
                where: {
                    shared_by_user_id: userId,
                    is_active: true
                },
                attributes: ['document_id']
            });

            const docIds = sharedDocIds.map(s => s.document_id);

            if (type === 'by-me') {
                where.id = {
                    [Op.in]: docIds
                };
            } else {
                // all: kết hợp với with-me
                const sharedWithMeIds = await DocumentShare.findAll({
                    where: {
                        shared_with_user_id: userId,
                        is_active: true
                    },
                    attributes: ['document_id']
                });
                const withMeIds = sharedWithMeIds.map(s => s.document_id);
                where.id = {
                    [Op.in]: [...docIds, ...withMeIds]
                };
            }
        }

        // ===== FILE ĐƯỢC CHIA SẺ VỚI TÔI =====
        if (type === 'with-me') {
            const sharedWithMeIds = await DocumentShare.findAll({
                where: {
                    shared_with_user_id: userId,
                    is_active: true
                },
                attributes: ['document_id']
            });
            where.id = {
                [Op.in]: sharedWithMeIds.map(s => s.document_id)
            };
        }

        // Lấy danh sách file
        const documents = await Document.findAll({
            where,
            include: [{
                    model: User,
                    as: 'uploader',
                    attributes: ['id', 'username', 'full_name']
                },
                {
                    model: DocumentShare,
                    as: 'shares',
                    where: {
                        [Op.or]: [{
                                shared_by_user_id: userId
                            },
                            {
                                shared_with_user_id: userId
                            }
                        ],
                        is_active: true
                    },
                    required: false,
                    include: [{
                            model: User,
                            as: 'sharedWithUser',
                            attributes: ['id', 'username', 'full_name']
                        },
                        {
                            model: User,
                            as: 'sharedByUser',
                            attributes: ['id', 'username', 'full_name']
                        }
                    ]
                }
            ],
            order: [
                ['created_at', 'DESC']
            ]
        });

        res.json({
            success: true,
            data: documents
        });

    } catch (error) {
        console.error('❌ Get shared documents error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách chia sẻ',
            error: error.message
        });
    }
};

// ===== THÊM VÀO CUỐI FILE =====

// 13. Lấy danh sách tài liệu quan trọng
const getImportantDocuments = async (req, res) => {
    try {
        const userId = req.userId;

        const documents = await Document.findAll({
            where: {
                uploader_id: userId,
                is_important: true,
                is_folder: false
            },
            include: [{
                model: User,
                as: 'uploader',
                attributes: ['id', 'username', 'full_name']
            }],
            order: [
                ['updated_at', 'DESC']
            ]
        });

        res.json({
            success: true,
            data: documents
        });

    } catch (error) {
        console.error('❌ Get important documents error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách tài liệu quan trọng',
            error: error.message
        });
    }
};

// 14. Lấy danh sách thùng rác
const getTrashDocuments = async (req, res) => {
    try {
        const userId = req.userId;

        const documents = await Document.findAll({
            where: {
                uploader_id: userId
            },
            paranoid: false, // ← QUAN TRỌNG
            order: [
                ['deletedAt', 'DESC']
            ]
        });

        // Chỉ lấy những record đã bị xóa mềm
        const trash = documents.filter(doc => doc.deletedAt !== null);

        res.json({
            success: true,
            data: trash
        });

    } catch (error) {
        console.error('❌ Get trash documents error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách thùng rác',
            error: error.message
        });
    }
};

// 15. Khôi phục tài liệu từ thùng rác
const restoreDocument = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const userId = req.userId;

        // ===== QUAN TRỌNG: phải có paranoid: false =====
        const document = await Document.findOne({
            where: {
                id: id,
                uploader_id: userId
            },
            paranoid: false // ← Cho phép tìm cả record đã bị xóa mềm
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // Kiểm tra xem có thực sự trong thùng rác không
        if (!document.deletedAt) {
            return res.status(400).json({
                success: false,
                message: 'Tài liệu này không nằm trong thùng rác'
            });
        }

        // Khôi phục
        await document.restore();

        res.json({
            success: true,
            message: 'Khôi phục tài liệu thành công',
            data: document
        });

    } catch (error) {
        console.error('❌ Restore document error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khôi phục tài liệu',
            error: error.message
        });
    }
};
// 16. Xóa vĩnh viễn tài liệu khỏi thùng rác
const permanentDeleteDocument = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const userId = req.userId;

        // ===== TÌM TÀI LIỆU (KỂ CẢ SOFT DELETE) =====
        const document = await Document.findOne({
            where: {
                id: id,
                uploader_id: userId
            },
            paranoid: false
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài liệu'
            });
        }

        // ===== XÓA FILE VẬT LÝ =====
        if (document.file_path) {
            const filePath = path.join(__dirname, '../..', document.file_path);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log('✅ File deleted permanently:', filePath);
                } catch (fileError) {
                    console.warn('⚠️ Cannot delete file:', fileError.message);
                }
            }
        }

        // ===== XÓA ACTIVITY LOGS TRƯỚC =====
        try {
            await sequelize.models.ActivityLog.destroy({
                where: {
                    document_id: id
                }
            });
            console.log('✅ Activity logs deleted for document:', id);
        } catch (logError) {
            console.warn('⚠️ Cannot delete activity logs:', logError.message);
        }

        // ===== XÓA VĨNH VIỄN (HARD DELETE) =====
        await document.destroy({
            force: true
        });

        console.log('✅ Document permanently deleted:', id);

        res.json({
            success: true,
            message: 'Xóa vĩnh viễn tài liệu thành công'
        });

    } catch (error) {
        console.error('❌ Permanent delete error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi xóa vĩnh viễn tài liệu',
            error: error.message
        });
    }
};

// ===== THÊM VÀO documentController.js =====

// 17. Lấy danh sách user trong đơn vị (cho Unit Admin)
const getUnitUsers = async (req, res) => {
    try {
        const userId = req.userId;

        // Lấy user hiện tại
        const currentUser = await User.findByPk(userId, {
            include: ['unit']
        });

        if (!currentUser) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }

        // Lấy tất cả đơn vị con
        const descendantUnits = await Unit.findAll({
            where: {
                path: {
                    [Op.startsWith]: currentUser.unit.path
                }
            },
            attributes: ['id']
        });

        const unitIds = descendantUnits.map(u => u.id);

        // Lấy user thuộc các đơn vị này
        const users = await User.findAll({
            where: {
                unit_id: {
                    [Op.in]: unitIds
                },
                is_active: true
            },
            attributes: ['id', 'username', 'full_name', 'email', 'role'],
            include: [{
                model: Unit,
                as: 'unit',
                attributes: ['id', 'name']
            }],
            order: [
                ['full_name', 'ASC']
            ]
        });

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('❌ Get unit users error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách user',
            error: error.message
        });
    }
};

// 18. Upload tài liệu công khai (cho Unit Admin)
const uploadPublicDocument = async (req, res) => {
    try {
        const {
            title,
            description,
            unit_id
        } = req.body;
        const userId = req.userId;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng chọn file để upload'
            });
        }

        // Kiểm tra quyền Unit Admin
        if (req.user.role !== 'UNIT_ADMIN' && req.user.role !== 'SYSTEM_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Chỉ Unit Admin mới được upload tài liệu công khai'
            });
        }

        // Kiểm tra unit tồn tại và thuộc về user
        const unit = await Unit.findByPk(unit_id);
        if (!unit) {
            return res.status(400).json({
                success: false,
                message: 'Đơn vị không tồn tại'
            });
        }

        // Kiểm tra user có thuộc đơn vị này không
        const userUnit = await Unit.findByPk(req.user.unit_id);
        if (!unit.path.startsWith(userUnit.path) && req.user.unit_id !== parseInt(unit_id)) {
            return res.status(403).json({
                success: false,
                message: 'Bạn chỉ có thể upload tài liệu công khai cho đơn vị của mình'
            });
        }

        // Fix encoding
        const fixedFileName = fixEncoding(req.file.originalname);
        let fixedTitle = title || fixedFileName;
        let fixedDescription = description || '';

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

        // Tạo document (is_public = true)
        const document = await Document.create({
            title: fixedTitle,
            description: fixedDescription,
            file_name: fixedFileName,
            file_path: `/uploads/${userId}/${req.file.filename}`,
            file_size: req.file.size,
            mime_type: req.file.mimetype,
            file_extension: path.extname(fixedFileName).substring(1),
            is_public: true,
            is_folder: false,
            uploader_id: userId,
            unit_id: unit_id,
            parent_id: null
        });

        // Cập nhật dung lượng user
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

        res.status(201).json({
            success: true,
            message: 'Upload tài liệu công khai thành công',
            data: document
        });

    } catch (error) {
        console.error('❌ Upload public document error:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (e) {
                console.error('Cannot delete temp file:', e.message);
            }
        }
        res.status(500).json({
            success: false,
            message: 'Lỗi upload tài liệu công khai',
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
    createFolder,
    getFolderContents,
    shareDocument,
    getSharedUsers,
    removeShare,
    getSharedDocuments,
    getImportantDocuments, // ← THÊM
    getTrashDocuments, // ← THÊM
    restoreDocument, // ← THÊM
    permanentDeleteDocument,
    getUnitUsers, // ← THÊM
    uploadPublicDocument
};