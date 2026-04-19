import { Router, Request, Response } from 'express';
import fs from 'fs';
import { query } from '../config/db';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const fileId = parseInt(req.params.id as string);

    if (!userId || isNaN(fileId)) {
      res.status(400).json({ error: 'Invalid request' });
      return;
    }

    const result = await query('SELECT * FROM files WHERE id = $1 AND user_id = $2', [fileId, userId]);
    const fileRecord = result.rows[0];

    if (!fileRecord) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    if (!fs.existsSync(fileRecord.path)) {
      res.status(404).json({ error: 'File no longer exists on disk' });
      return;
    }

    res.setHeader('Content-Disposition', `attachment; filename="${fileRecord.original_name}"`);
    res.setHeader('Content-Type', fileRecord.mimetype);

    const fileStream = fs.createReadStream(fileRecord.path);
    fileStream.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error during file download' });
  }
});

export default router;
