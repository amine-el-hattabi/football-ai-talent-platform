import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.middleware';

const prisma = new PrismaClient();
const router = Router();

// GET /admin/stats
router.get('/stats', authenticate, requireRole('ADMIN'), async (_req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalPlayers, totalScouts, totalVideos, totalAnalyses,
           analyzedVideos, failedVideos, processingVideos] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'PLAYER' } }),
      prisma.user.count({ where: { role: 'SCOUT' } }),
      prisma.video.count(),
      prisma.analysis.count({ where: { status: 'COMPLETED' } }),
      prisma.video.count({ where: { status: 'ANALYZED' } }),
      prisma.video.count({ where: { status: 'FAILED' } }),
      prisma.video.count({ where: { status: 'PROCESSING' } }),
    ]);

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, email: true, role: true, createdAt: true, isActive: true },
    });

    return res.json({
      success: true,
      data: {
        users: { total: totalUsers, players: totalPlayers, scouts: totalScouts },
        videos: { total: totalVideos, analyzed: analyzedVideos, failed: failedVideos, processing: processingVideos },
        analyses: { total: totalAnalyses },
        recentUsers,
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// PATCH /admin/users/:id/suspend
router.patch('/users/:id/suspend', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return res.json({ success: true, data: { id: user.id, isActive: user.isActive } });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// PATCH /admin/users/:id/activate
router.patch('/users/:id/activate', authenticate, requireRole('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: true },
    });
    return res.json({ success: true, data: { id: user.id, isActive: user.isActive } });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

export { router as adminRouter };
