const {
    DataTypes
} = require('sequelize');
const {
    sequelize
} = require('../config/database');

const DocumentShare = sequelize.define('DocumentShare', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    document_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'documents',
            key: 'id'
        }
    },
    shared_with_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    shared_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    permission: {
        type: DataTypes.ENUM('VIEW', 'EDIT'),
        defaultValue: 'VIEW'
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'document_shares',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{
        unique: true,
        fields: ['document_id', 'shared_with_user_id']
    }]
});

module.exports = DocumentShare;