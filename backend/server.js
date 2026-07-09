require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const {
    connectDB
} = require('./src/config/database');
const routes = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
if (process.env.NODE_ENV === 'production') {
    app.use(helmet());
} else {
    // Development: KHÔNG DÙNG HELMET
    // Chỉ dùng các header cần thiết
    app.use((req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        next();
    });
}
// CORS
app.use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5176'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(compression());
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000
});
app.use('/api', limiter);

app.use(express.json({
    limit: '50mb'
}));
app.use(express.urlencoded({
    extended: true,
    limit: '50mb'
}));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads/thumbs', express.static(path.join(__dirname, 'uploads/thumbs')));

// Routes
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint không tồn tại'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('❌ ERROR DETAILS:', err.stack); // ← In đầy đủ lỗi
    console.error('❌ ERROR MESSAGE:', err.message);
    console.error('❌ ERROR NAME:', err.name);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Lỗi server',
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            details: err.details || null
        })
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        // Đồng bộ models (có thể tắt nếu đã tạo bảng bằng tay)
        const {
            sequelize
        } = require('./src/models');
        await sequelize.sync({
            alter: false
        }); // false để không thay đổi bảng đã có

        app.listen(PORT, () => {
            console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
            console.log(`📝 Environment: ${process.env.NODE_ENV}`);
            console.log(`🗄️  Database: PostgreSQL`);
        });
    } catch (error) {
        console.error('❌ Không thể khởi động server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;