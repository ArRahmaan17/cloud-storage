"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const db_1 = require("../config/db");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.get('/:id', auth_1.authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        const fileId = parseInt(req.params.id);
        if (!userId || isNaN(fileId)) {
            res.status(400).json({ error: 'Invalid request' });
            return;
        }
        const result = await (0, db_1.query)('SELECT * FROM files WHERE id = $1 AND user_id = $2', [fileId, userId]);
        const fileRecord = result.rows[0];
        if (!fileRecord) {
            res.status(404).json({ error: 'File not found' });
            return;
        }
        if (!fs_1.default.existsSync(fileRecord.path)) {
            res.status(404).json({ error: 'File no longer exists on disk' });
            return;
        }
        res.setHeader('Content-Disposition', `attachment; filename="${fileRecord.original_name}"`);
        res.setHeader('Content-Type', fileRecord.mimetype);
        const fileStream = fs_1.default.createReadStream(fileRecord.path);
        fileStream.pipe(res);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during file download' });
    }
});
exports.default = router;
//# sourceMappingURL=download.js.map