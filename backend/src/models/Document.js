const {
    DataTypes
} = require('sequelize');
const {
    sequelize
} = require('../config/database');

const Document = sequelize.define('Document', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    file_name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    file_path: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    thumb_path: {
        type: DataTypes.STRING(500),
        allowNull: true,
        defaultValue: null
    },
    file_size: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    mime_type: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    file_extension: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    is_public: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_important: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },

    is_folder: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    parent_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'documents',
            key: 'id'
        }
    },
    uploader_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    unit_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'units',
            key: 'id'
        }
    },
    view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    download_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    version: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    }
}, {
    tableName: 'documents',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true
});

Document.hasMany(Document, {
    foreignKey: 'parent_id',
    as: 'children'
});
Document.belongsTo(Document, {
    foreignKey: 'parent_id',
    as: 'parent'
});
module.exports = Document;