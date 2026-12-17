import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import goalRoutes from './routes/goal.routes.js';
import authRoutes from './routes/auth.routes.js';
import badgeRoutes from './routes/badge.routes.js';
import noteRoutes from './routes/note.routes.js';
import { getJwtSecret } from './lib/auth.js';
import prisma from './lib/prisma.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();
const PORT = 5000;
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

try {
  getJwtSecret();
  if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_ORIGIN) {
    throw new Error('CLIENT_ORIGIN must be configured in production.');
  }
  if (process.env.NODE_ENV === 'production' && !clientOrigin.startsWith('https://')) {
    throw new Error('CLIENT_ORIGIN must use HTTPS in production.');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Invalid server configuration.');
  process.exit(1);
}

app.use(helmet());
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 2 : 0);

app.use('/api/auth', authRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/notes', noteRoutes);

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: 'ok' });
  } catch {
    return res.status(503).json({ status: 'unavailable' });
  }
});

app.get('/', (req, res) => {
  res.send('Le serveur de Goal Tracker est en ligne ! 🚀');
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route introuvable.' });
});
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});