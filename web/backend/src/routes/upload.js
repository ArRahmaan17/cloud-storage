"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const db_1 = require("../config/db");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Configure multer storage
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path_1.default.join(__dirname, '../../uploads');
        if (!fs_1.default.existsSync(uploadPath)) {
            fs_1.default.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Save file with a unique name to avoid collisions
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = (0, multer_1.default)({ storage });
router.post('/', auth_1.authenticateToken, upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        // Save metadata to DB
        const result = await (0, db_1.query)('INSERT INTO files (user_id, filename, original_name, mimetype, size, path) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [userId, file.filename, file.originalname, file.mimetype, file.size, file.path]);
        res.status(201).json({ message: 'File uploaded successfully', file: result.rows[0] });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during upload' });
    }
});
exports.default = router;
//# sourceMappingURL=upload.js.map