import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { initializeMockStore } from './db/mockStore';
import { detectConflicts } from './services/conflictDetectionService';
import glossaryRoutes from './routes/glossary';
import conflictRoutes from './routes/conflicts';
import recommendationRoutes from './routes/recommendations';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// API Routes
app.use('/api/glossary', glossaryRoutes);
app.use('/api/conflicts', conflictRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Initialize in-memory demo dataset and start server
async function start() {
  try {
    initializeMockStore();
    console.log('Mock data store initialized');
    const conflicts = await detectConflicts();
    console.log(`Precomputed ${conflicts.length} glossary conflicts`);

    app.listen(port, () => {
      console.log(`GlossIQ Backend listening on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
