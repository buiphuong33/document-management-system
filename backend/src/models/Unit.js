const {
    DataTypes
} = require('sequelize');
const {
    sequelize
} = require('../config/database');

const Unit = sequelize.define('Unit', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    parent_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'units',
            key: 'id'
        }
    },
    path: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue: '/'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'units',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true // Soft delete (deleted_at)
});

// Hook để tự động tạo path
Unit.beforeCreate(async (unit) => {
    if (unit.parent_id) {
        const parent = await Unit.findByPk(unit.parent_id);
        if (parent) {
            unit.path = parent.path + unit.id + '/';
        } else {
            unit.path = '/' + unit.id + '/';
        }
    } else {
        unit.path = '/' + unit.id + '/';
    }
});

module.exports = Unit;