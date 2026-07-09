const {
    User,
    Unit,
    Document,
    sequelize
} = require('../models');
const {
    Op
} = require('sequelize');
const bcrypt = require('bcryptjs');

// ============================================
// USER MANAGEMENT
// ============================================

// 1. Lấy danh sách user (có phân trang và lọc)
const getUsers = async (req, res) => {
    try {
        const {
            page = 1, limit = 20, search, role, unit_id
        } = req.query;
        const offset = (page - 1) * limit;
        let where = {};

        // Tìm kiếm
        if (search) {
            where[Op.or] = [{
                    username: {
                        [Op.iLike]: `%${search}%`
                    }
                },
                {
                    full_name: {
                        [Op.iLike]: `%${search}%`
                    }
                },
                {
                    email: {
                        [Op.iLike]: `%${search}%`
                    }
                }
            ];
        }

        // Lọc theo role
        if (role) {
            where.role = role;
        }

        // Lọc theo unit
        if (unit_id) {
            where.unit_id = parseInt(unit_id);
        }

        const {
            count,
            rows
        } = await User.findAndCountAll({
            where,
            include: [{
                model: Unit,
                as: 'unit',
                attributes: ['id', 'name', 'path']
            }],
            attributes: {
                exclude: ['password_hash']
            },
            order: [
                ['created_at', 'DESC']
            ],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: {
                users: rows,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('❌ Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách user',
            error: error.message
        });
    }
};

// 2. Tạo user mới
const createUser = async (req, res) => {
    try {
        const {
            username,
            password,
            full_name,
            email,
            unit_id,
            role
        } = req.body;

        // Kiểm tra username/email đã tồn tại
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

        // Kiểm tra unit tồn tại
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
            role: role || 'USER'
        });

        // Loại bỏ password_hash
        const userData = user.toJSON();
        delete userData.password_hash;

        res.status(201).json({
            success: true,
            message: 'Tạo user thành công',
            data: userData
        });
    } catch (error) {
        console.error('❌ Create user error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi tạo user',
            error: error.message
        });
    }
};

// 3. Cập nhật user
const updateUser = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const {
            full_name,
            email,
            unit_id,
            role,
            is_active,
            password
        } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }

        // Kiểm tra unit nếu có
        if (unit_id) {
            const unit = await Unit.findByPk(unit_id);
            if (!unit) {
                return res.status(400).json({
                    success: false,
                    message: 'Đơn vị không tồn tại'
                });
            }
        }

        // Cập nhật
        const updateData = {};
        if (full_name) updateData.full_name = full_name;
        if (email) updateData.email = email;
        if (unit_id) updateData.unit_id = unit_id;
        if (role) updateData.role = role;
        if (is_active !== undefined) updateData.is_active = is_active;
        if (password) updateData.password_hash = password;

        await user.update(updateData);

        const updatedUser = await User.findByPk(id, {
            include: [{
                model: Unit,
                as: 'unit'
            }],
            attributes: {
                exclude: ['password_hash']
            }
        });

        res.json({
            success: true,
            message: 'Cập nhật user thành công',
            data: updatedUser
        });
    } catch (error) {
        console.error('❌ Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi cập nhật user',
            error: error.message
        });
    }
};

// 4. Xóa user
const deleteUser = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }

        // Không cho xóa admin cuối cùng
        const adminCount = await User.count({
            where: {
                role: 'SYSTEM_ADMIN'
            }
        });
        if (user.role === 'SYSTEM_ADMIN' && adminCount <= 1) {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa admin cuối cùng của hệ thống'
            });
        }

        await user.destroy();

        res.json({
            success: true,
            message: 'Xóa user thành công'
        });
    } catch (error) {
        console.error('❌ Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi xóa user',
            error: error.message
        });
    }
};

// ============================================
// UNIT MANAGEMENT
// ============================================

// 5. Lấy cây đơn vị
const getUnitTree = async (req, res) => {
    try {
        const units = await Unit.findAll({
            order: [
                ['path', 'ASC']
            ]
        });

        // Xây dựng cây
        const buildTree = (items, parentId = null) => {
            return items
                .filter(item => item.parent_id === parentId)
                .map(item => ({
                    ...item.toJSON(),
                    children: buildTree(items, item.id)
                }));
        };

        const tree = buildTree(units);

        res.json({
            success: true,
            data: tree
        });
    } catch (error) {
        console.error('❌ Get unit tree error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy cây đơn vị',
            error: error.message
        });
    }
};

// 6. Tạo đơn vị mới
const createUnit = async (req, res) => {
    try {
        const {
            name,
            parent_id,
            description
        } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên đơn vị'
            });
        }

        // Kiểm tra parent_id
        if (parent_id) {
            const parent = await Unit.findByPk(parent_id);
            if (!parent) {
                return res.status(400).json({
                    success: false,
                    message: 'Đơn vị cha không tồn tại'
                });
            }
        }

        const unit = await Unit.create({
            name,
            parent_id: parent_id || null,
            description: description || ''
        });

        res.status(201).json({
            success: true,
            message: 'Tạo đơn vị thành công',
            data: unit
        });
    } catch (error) {
        console.error('❌ Create unit error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi tạo đơn vị',
            error: error.message
        });
    }
};

// 7. Cập nhật đơn vị
const updateUnit = async (req, res) => {
    try {
        const {
            id
        } = req.params;
        const {
            name,
            description
        } = req.body;

        const unit = await Unit.findByPk(id);
        if (!unit) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn vị'
            });
        }

        await unit.update({
            name: name || unit.name,
            description: description !== undefined ? description : unit.description
        });

        res.json({
            success: true,
            message: 'Cập nhật đơn vị thành công',
            data: unit
        });
    } catch (error) {
        console.error('❌ Update unit error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi cập nhật đơn vị',
            error: error.message
        });
    }
};

// 8. Xóa đơn vị
const deleteUnit = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        const unit = await Unit.findByPk(id);
        if (!unit) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn vị'
            });
        }

        // Kiểm tra có đơn vị con không
        const children = await Unit.count({
            where: {
                parent_id: id
            }
        });
        if (children > 0) {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa đơn vị có đơn vị con'
            });
        }

        // Kiểm tra có user trong đơn vị không
        const users = await User.count({
            where: {
                unit_id: id
            }
        });
        if (users > 0) {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa đơn vị có người dùng'
            });
        }

        await unit.destroy();

        res.json({
            success: true,
            message: 'Xóa đơn vị thành công'
        });
    } catch (error) {
        console.error('❌ Delete unit error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi xóa đơn vị',
            error: error.message
        });
    }
};

// ============================================
// DASHBOARD STATS
// ============================================

// 9. Lấy thống kê tổng quan
const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalUnits,
            totalDocuments,
            totalStorage
        ] = await Promise.all([
            User.count(),
            Unit.count(),
            Document.count(),
            Document.sum('file_size')
        ]);

        // ===== THÊM TRY-CATCH CHO TỪNG QUERY =====
        let usersByRole = [];
        let usersByUnit = [];

        try {
            usersByRole = await User.findAll({
                attributes: [
                    'role',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: ['role'],
                raw: true
            });
        } catch (roleError) {
            console.warn('⚠️ Lỗi lấy usersByRole:', roleError.message);
            usersByRole = [];
        }

        try {
            usersByUnit = await User.findAll({
                attributes: [
                    'unit_id',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                include: [{
                    model: Unit,
                    as: 'unit',
                    attributes: ['id', 'name']
                }],
                group: ['unit_id', 'unit.id', 'unit.name'],
                raw: true,
                nest: true
            });
        } catch (unitError) {
            console.warn('⚠️ Lỗi lấy usersByUnit:', unitError.message);
            usersByUnit = [];
        }

        res.json({
            success: true,
            data: {
                totalUsers: totalUsers || 0,
                totalUnits: totalUnits || 0,
                totalDocuments: totalDocuments || 0,
                totalStorage: totalStorage || 0,
                usersByRole: usersByRole || [],
                usersByUnit: usersByUnit || []
            }
        });

    } catch (error) {
        console.error('❌ Get dashboard stats error:', error);
        console.error('❌ Error stack:', error.stack);

        // ===== TRẢ VỀ DỮ LIỆU MẶC ĐỊNH THAY VÌ LỖI 500 =====
        res.status(200).json({
            success: true,
            data: {
                totalUsers: 0,
                totalUnits: 0,
                totalDocuments: 0,
                totalStorage: 0,
                usersByRole: [],
                usersByUnit: []
            },
            message: 'Lỗi khi lấy thống kê, trả về dữ liệu mặc định'
        });
    }
};

module.exports = {
    // User management
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    // Unit management
    getUnitTree,
    createUnit,
    updateUnit,
    deleteUnit,
    // Dashboard
    getDashboardStats
};