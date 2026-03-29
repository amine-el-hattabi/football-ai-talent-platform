import express from 'express';
import cors from 'cors';
import path from 'path';
import { authRouter } from './routes/auth.routes';
import { playerRouter } from './routes/player.routes';
import { videoRouter } from './routes/video.routes';
import { scoutRouter } from './routes/scout.routes';
import { notificationRouter } from './routes/notification.routes';
import { adminRouter } from './routes/admin.routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/players', playerRouter);
app.use('/api/v1/videos', videoRouter);
app.use('/api/v1/scouts', scoutRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/admin', adminRouter);

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🏟️  ScoutLens API running on http://localhost:${PORT}`);
  console.log(`📚 Health check: http://localhost:${PORT}/api/v1/health\n`);
});

export default app;
