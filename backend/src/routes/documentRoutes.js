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

// Upload tài liệu
router.post('/', upload.single('file'), documentController.uploadDocument);

// Lấy danh sách tài liệu
router.get('/', documentController.getDocuments);

// Lấy chi tiết tài liệu
router.get('/:id', documentController.getDocumentById);

// Cập nhật tài liệu
router.put('/:id', documentController.updateDocument);

// Xóa tài liệu
router.delete('/:id', documentController.deleteDocument);

// Đánh dấu quan trọng
router.patch('/:id/important', documentController.toggleImportant);

router.post('/folders', authMiddleware, documentController.createFolder);

// Lấy nội dung folder
router.get('/folders/:folderId/contents', authMiddleware, documentController.getFolderContents);

module.exports = router;