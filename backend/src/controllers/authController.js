const jwt = require('jsonwebtoken');
const {
    User,
    Unit
} = require('../models');
const {
    Op
} = require('sequelize');

// Đăng ký
const register = async (req, res) => {
    try {
        const {
            username,
            password,
            full_name,
            email,
            unit_id
        } = req.body;

        // Kiểm tra username hoặc email đã tồn tại
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{
                        username
                    },
                    {
                        email
                    }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Tên đăng nhập hoặc email đã tồn tại'
            });
        }

        // Kiểm tra đơn vị tồn tại
        const unit = await Unit.findByPk(unit_id);
        if (!unit) {
            return res.status(400).json({
                success: false,
                message: 'Đơn vị không tồn tại'
            });
        }

        // Tạo user
        const user = await User.create({
            username,
            password_hash: password,
            full_name,
            email,
            unit_id,
            role: 'USER'
        });

        // Lấy user đã tạo (không bao gồm password)
        const userData = await User.findByPk(user.id, {
            attributes: {
                exclude: ['password_hash']
            },
            include: ['unit']
        });

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công',
            data: userData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi đăng ký',
            error: error.message
        });
    }
};

// Đăng nhập
const login = async (req, res) => {
    try {
        const {
            username,
            password
        } = req.body;

        // Tìm user
        const user = await User.findOne({
            where: {
                username
            },
            include: ['unit']
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Tên đăng nhập hoặc mật khẩu không đúng'
            });
        }

        // Kiểm tra tài khoản active
        if (!user.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Tài khoản đã bị khóa'
            });
        }

        // Kiểm tra mật khẩu
        const isValidPassword = await user.validatePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Tên đăng nhập hoặc mật khẩu không đúng'
            });
        }

        // Cập nhật last_login
        await user.update({
            last_login: new Date()
        });

        // Tạo JWT token
        const token = jwt.sign({
                id: user.id,
                username: user.username,
                role: user.role,
                unit_id: user.unit_id
            },
            process.env.JWT_SECRET, {
                expiresIn: process.env.JWT_EXPIRE || '7d'
            }
        );

        // Lấy user data (không password)
        const userData = user.toJSON();

        res.json({
            success: true,
            message: 'Đăng nhập thành công',
            data: {
                user: userData,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi đăng nhập',
            error: error.message
        });
    }
};

// Lấy thông tin user hiện tại
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.userId, {
            attributes: {
                exclude: ['password_hash']
            },
            include: ['unit']
        });

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy thông tin user',
            error: error.message
        });
    }
};

// Đổi mật khẩu
const changePassword = async (req, res) => {
    try {
        const {
            oldPassword,
            newPassword
        } = req.body;
        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        // Kiểm tra mật khẩu cũ
        const isValid = await user.validatePassword(oldPassword);
        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu cũ không đúng'
            });
        }

        // Cập nhật mật khẩu mới
        user.password_hash = newPassword;
        await user.save();

        res.json({
            success: true,
            message: 'Đổi mật khẩu thành công'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi đổi mật khẩu',
            error: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getCurrentUser,
    changePassword
};