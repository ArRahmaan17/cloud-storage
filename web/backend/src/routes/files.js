"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../config/db");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const limit = parseInt(req.query.limit) || 100;
        const offset = parseInt(req.query.offset) || 0;
        const result = await (0, db_1.query)('SELECT id, filename, original_name, mimetype, size, created_at FROM files WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3', [userId, limit, offset]);
        res.json({ files: result.rows });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error while fetching files' });
    }
});
exports.default = router;
//# sourceMappingURL=files.js.map