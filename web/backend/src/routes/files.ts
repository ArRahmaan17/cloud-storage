import { Router, Request, Response } from 'express';
import { query } from '../config/db';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await query(
      'SELECT id, filename, original_name, mimetype, size, created_at FROM files WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [userId, limit, offset]
    );

    res.json({ files: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error while fetching files' });
  }
});

export default router;
