import { Router, Request, Response } from 'express';
import { generateRecommendations, getRecommendations, approveRecommendation, rejectRecommendation } from '../services/recommendationService';

const router = Router();

// Generate recommendation for a conflict
router.post('/generate/:conflictId', async (req: Request, res: Response) => {
  try {
    const recommendation = await generateRecommendations(req.params.conflictId);
    res.json({ success: true, data: recommendation });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all pending recommendations
router.get('/pending', async (req: Request, res: Response) => {
  try {
    const recommendations = await getRecommendations('pending');
    res.json({ success: true, data: recommendations });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Approve recommendation
router.post('/:id/approve', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'system';
    const result = await approveRecommendation(req.params.id, userId, req.body.editedDefinition);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Reject recommendation
router.post('/:id/reject', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'system';
    const result = await rejectRecommendation(req.params.id, userId, req.body.reason || '');
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
