const {
    sequelize
} = require('../config/database');
const User = require('./User');
const Unit = require('./Unit');
const Document = require('./Document');
const DocumentShare = require('./DocumentShare');
const ActivityLog = require('./ActivityLog');

// Định nghĩa quan hệ giữa các model

Document.hasMany(Document, {
    foreignKey: 'parent_id',
    as: 'subfolders', // ← ĐỔI TÊN ALIAS
    onDelete: 'CASCADE'
});
Document.belongsTo(Document, {
    foreignKey: 'parent_id',
    as: 'parentFolder' // ← ĐỔI TÊN ALIAS
});

// Unit - User (One-to-Many)
Unit.hasMany(User, {
    foreignKey: 'unit_id',
    as: 'users'
});
User.belongsTo(Unit, {
    foreignKey: 'unit_id',
    as: 'unit'
});

// Unit - Document (One-to-Many)
Unit.hasMany(Document, {
    foreignKey: 'unit_id',
    as: 'documents'
});
Document.belongsTo(Unit, {
    foreignKey: 'unit_id',
    as: 'unit'
});

// User - Document (One-to-Many)
User.hasMany(Document, {
    foreignKey: 'uploader_id',
    as: 'uploadedDocuments'
});
Document.belongsTo(User, {
    foreignKey: 'uploader_id',
    as: 'uploader'
});

// Document - DocumentShare (One-to-Many)
Document.hasMany(DocumentShare, {
    foreignKey: 'document_id',
    as: 'shares'
});
DocumentShare.belongsTo(Document, {
    foreignKey: 'document_id',
    as: 'document'
});

// User - DocumentShare (One-to-Many)
User.hasMany(DocumentShare, {
    foreignKey: 'shared_with_user_id',
    as: 'sharedDocuments'
});
DocumentShare.belongsTo(User, {
    foreignKey: 'shared_with_user_id',
    as: 'sharedWithUser'
});

User.hasMany(DocumentShare, {
    foreignKey: 'shared_by_user_id',
    as: 'sharedByUser'
});
DocumentShare.belongsTo(User, {
    foreignKey: 'shared_by_user_id',
    as: 'sharedByUser'
});

module.exports = {
    sequelize,
    User,
    Unit,
    Document,
    DocumentShare,
    ActivityLog
};