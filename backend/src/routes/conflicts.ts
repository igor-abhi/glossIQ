import { Router, Request, Response } from 'express';
import { detectConflicts, getConflicts, getConflictById } from '../services/conflictDetectionService';

const router = Router();

// Run conflict detection
router.post('/detect', async (req: Request, res: Response) => {
  try {
    const conflicts = await detectConflicts();
    res.json({ success: true, data: conflicts, count: conflicts.length });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all pending conflicts
router.get('/pending', async (req: Request, res: Response) => {
  try {
    const conflicts = await getConflicts();
    res.json({ success: true, data: conflicts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single conflict
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const conflict = await getConflictById(req.params.id);
    if (!conflict) {
      return res.status(404).json({ success: false, error: 'Conflict not found' });
    }
    res.json({ success: true, data: conflict });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
