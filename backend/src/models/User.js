const {
    DataTypes
} = require('sequelize');
const {
    sequelize
} = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true,
            len: [3, 50]
        }
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    full_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    unit_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'units',
            key: 'id'
        }
    },
    role: {
        type: DataTypes.ENUM('USER', 'UNIT_ADMIN', 'SYSTEM_ADMIN'),
        defaultValue: 'USER'
    },
    storage_quota: {
        type: DataTypes.BIGINT,
        defaultValue: 10737418240,
        get() {
            const value = this.getDataValue('storage_quota');
            return value ? Number(value) : 10737418240;
        } // 10GB
    },
    used_storage: {
        type: DataTypes.BIGINT,
        defaultValue: 0,
        get() {
            const value = this.getDataValue('used_storage');
            return value ? Number(value) : 0;
        }
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    last_login: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Mã hóa mật khẩu trước khi lưu
User.beforeCreate(async (user) => {
    if (user.password_hash) {
        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
    }
});

User.beforeUpdate(async (user) => {
    if (user.changed('password_hash')) {
        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
    }
});

// Phương thức kiểm tra mật khẩu
User.prototype.validatePassword = async function (password) {
    return await bcrypt.compare(password, this.password_hash);
};

// Phương thức lấy thông tin không bao gồm password
User.prototype.toJSON = function () {
    const values = {
        ...this.get()
    };
    delete values.password_hash;
    return values;
};

module.exports = User;