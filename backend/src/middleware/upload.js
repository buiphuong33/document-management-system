const multer = require('multer');
const path = require('path');
const {
    v4: uuidv4
} = require('uuid');
const fs = require('fs');

// Cấu hình storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../../uploads/temp');

        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, {
                recursive: true
            });
        }

        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        console.log("================================");
        console.log("Original:", file.originalname);

        try {
            console.log(
                "Decoded:",
                Buffer.from(file.originalname, "latin1").toString("utf8")
            );
        } catch (err) {
            console.log("Decode error:", err.message);
        }

        console.log("================================");

        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);

        const filename = `${uuidv4()}-${nameWithoutExt}${ext}`;

        cb(null, filename);
    }
});

// Filter file
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg',
        'image/png',
        'image/gif',
        'text/plain',
        'text/csv'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Định dạng file không được hỗ trợ'), false);
    }
};

// Tạo upload middleware
const upload = multer({
    storage: storage,
    limits: {
        fileSize: process.env.MAX_FILE_SIZE || 10 * 1024 * 1024 // 10MB
    },
    fileFilter: fileFilter
});

module.exports = upload;