const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const documentRoutes = require('./documentRoutes');
const adminRoutes = require('./adminRoutes');
const userRoutes = require('./userRoutes');
const unitAdminRoutes = require('./unitAdminRoutes');

// Health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// Auth routes
router.use('/auth', authRoutes);

// Document routes
router.use('/documents', documentRoutes);

// Admin routes
router.use('/admin', adminRoutes);
//unit admin routes
router.use('/unit-admin', unitAdminRoutes);
// user routes
router.use('/users', userRoutes);

module.exports = router;