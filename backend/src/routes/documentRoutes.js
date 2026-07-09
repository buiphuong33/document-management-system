const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const {
    authMiddleware,
    checkDocumentPermission
} = require('../middleware/auth');
const upload = require('../middleware/upload');

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ============================================
// ROUTE CỤ THỂ (KHÔNG CÓ THAM SỐ)
// ============================================

// Upload tài liệu
router.post('/', upload.single('file'), documentController.uploadDocument);

// Lấy danh sách tài liệu
router.get('/', documentController.getDocuments);

// Lấy danh sách file đã chia sẻ và được chia sẻ
router.get('/shared', documentController.getSharedDocuments); // ← ĐẶT TRƯỚC /:id

// Lấy danh sách tài liệu quan trọng
router.get('/important', documentController.getImportantDocuments); // ← THÊM

// Lấy danh sách thùng rác
router.get('/trash', documentController.getTrashDocuments); // ← THÊM

// Tạo folder
router.post('/folders', authMiddleware, documentController.createFolder);

// Lấy nội dung folder
router.get('/folders/:folderId/contents', authMiddleware, documentController.getFolderContents);

// ============================================
// ROUTE CÓ THAM SỐ (ĐẶT SAU CÁC ROUTE CỤ THỂ)
// ============================================

// Lấy chi tiết tài liệu
router.get('/:id', documentController.getDocumentById);

// Cập nhật tài liệu
router.put('/:id', documentController.updateDocument);

// Xóa tài liệu
router.delete('/:id', documentController.deleteDocument);

// Khôi phục tài liệu từ thùng rác
router.patch('/:id/restore', documentController.restoreDocument); // ← THÊM

// Đánh dấu quan trọng
router.patch('/:id/important', documentController.toggleImportant);


// Xóa vĩnh viễn
router.delete('/:id/permanent', documentController.permanentDeleteDocument); // ← THÊM

// ============================================
// CHIA SẺ TÀI LIỆU
// ============================================

// Chia sẻ tài liệu
router.post('/:id/share', documentController.shareDocument);

// Lấy danh sách người được chia sẻ
router.get('/:id/shared-users', documentController.getSharedUsers);

// Hủy chia sẻ
router.delete('/:id/share/:userId', documentController.removeShare);

module.exports = router;