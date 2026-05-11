import { Router, Request, Response } from 'express';
import { getAllTerms, getTermById, createTerm, updateTerm, getGlossaryStats, getAuditTrail, importGlossaryTerms } from '../services/glossaryService';

const router = Router();

// Get all glossary terms
router.get('/terms', async (req: Request, res: Response) => {
  try {
    const terms = await getAllTerms();
    res.json({ success: true, data: terms });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Import glossary terms from external JSON dataset
router.post('/import', async (req: Request, res: Response) => {
  try {
    const userId = (req.headers['x-user-id'] as string) || 'system';
    const terms = Array.isArray(req.body) ? req.body : req.body.terms;

    if (!Array.isArray(terms)) {
      return res.status(400).json({ success: false, error: 'Expected an array of glossary terms' });
    }

    const result = await importGlossaryTerms(terms, userId);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single term
router.get('/terms/:id', async (req: Request, res: Response) => {
  try {
    const term = await getTermById(req.params.id);
    if (!term) {
      return res.status(404).json({ success: false, error: 'Term not found' });
    }
    res.json({ success: true, data: term });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new term
router.post('/terms', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'system';
    const term = await createTerm(req.body, userId);
    res.status(201).json({ success: true, data: term });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update term
router.put('/terms/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'system';
    const term = await updateTerm(req.params.id, req.body, userId);
    res.json({ success: true, data: term });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get glossary statistics
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const stats = await getGlossaryStats();
    res.json({ success: true, data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get audit trail
router.get('/audit-trail', async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const trail = await getAuditTrail(limit);
    res.json({ success: true, data: trail });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
