const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const {
    authMiddleware,
    checkRole
} = require('../middleware/auth');

// Tất cả routes admin đều cần xác thực và role SYSTEM_ADMIN
router.use(authMiddleware);
router.use(checkRole('SYSTEM_ADMIN'));

// ============================================
// USER MANAGEMENT
// ============================================
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// ============================================
// UNIT MANAGEMENT
// ============================================
router.get('/units/tree', adminController.getUnitTree);
router.post('/units', adminController.createUnit);
router.put('/units/:id', adminController.updateUnit);
router.delete('/units/:id', adminController.deleteUnit);

// ============================================
// DASHBOARD
// ============================================
router.get('/dashboard/stats', adminController.getDashboardStats);

module.exports = router;