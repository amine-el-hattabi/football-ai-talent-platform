import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.middleware';

const prisma = new PrismaClient();
const router = Router();

// GET /scouts/discover - Search players
router.get('/discover', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const {
      positions, ageMin, ageMax, scoreMin, scoreMax,
      location, country, foot, heightMin, heightMax,
      sortBy = 'talentScore', sortOrder = 'desc',
      page = '1', perPage = '20'
    } = req.query;

    const where: any = {};

    if (positions) {
      const posArr = (positions as string).split(',');
      where.primaryPosition = { in: posArr };
    }

    if (ageMin || ageMax) {
      const now = new Date();
      if (ageMax) {
        where.dateOfBirth = { ...where.dateOfBirth, gte: new Date(now.getFullYear() - parseInt(ageMax as string), now.getMonth(), now.getDate()) };
      }
      if (ageMin) {
        where.dateOfBirth = { ...where.dateOfBirth, lte: new Date(now.getFullYear() - parseInt(ageMin as string), now.getMonth(), now.getDate()) };
      }
    }

    if (scoreMin) where.latestTalentScore = { ...where.latestTalentScore, gte: parseFloat(scoreMin as string) };
    if (scoreMax) where.latestTalentScore = { ...where.latestTalentScore, lte: parseFloat(scoreMax as string) };

    if (location) where.city = { contains: location as string };
    if (country) where.nationality = { contains: country as string };
    if (foot) where.preferredFoot = foot as string;

    if (heightMin) where.height = { ...where.height, gte: parseInt(heightMin as string) };
    if (heightMax) where.height = { ...where.height, lte: parseInt(heightMax as string) };

    // Only show players with completed analyses
    where.latestTalentScore = { ...where.latestTalentScore, gt: 0 };

    const pageNum = parseInt(page as string);
    const perPageNum = parseInt(perPage as string);
    const skip = (pageNum - 1) * perPageNum;

    const orderBy: any = {};
    if (sortBy === 'talentScore') orderBy.latestTalentScore = sortOrder;
    else if (sortBy === 'recent') orderBy.updatedAt = sortOrder;
    else if (sortBy === 'views') orderBy.totalProfileViews = sortOrder;
    else orderBy.latestTalentScore = 'desc';

    const [players, total] = await Promise.all([
      prisma.playerProfile.findMany({
        where,
        orderBy,
        skip,
        take: perPageNum,
        include: {
          analyses: {
            where: { status: 'COMPLETED' },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      prisma.playerProfile.count({ where }),
    ]);

    const data = players.map((p: any) => {
      const age = Math.floor((Date.now() - new Date(p.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      const lastAnalysis = p.analyses[0];
      let metrics = null;
      if (lastAnalysis?.metrics) {
        try { metrics = JSON.parse(lastAnalysis.metrics); } catch {}
      }

      return {
        id: p.id,
        fullName: p.fullName,
        age,
        city: p.city,
        nationality: p.nationality,
        primaryPosition: p.primaryPosition,
        preferredFoot: p.preferredFoot,
        height: p.height,
        latestTalentScore: p.latestTalentScore,
        photoUrl: p.photoUrl,
        currentClub: p.currentClub,
        lastAnalyzedAt: lastAnalysis?.completedAt || null,
        totalAnalyses: p.analyses.length,
        goalsTotal: metrics?.goalsDetected || 0,
        sprintCount: metrics?.sprintCount || 0,
      };
    });

    return res.json({
      success: true,
      data,
      meta: {
        page: pageNum,
        perPage: perPageNum,
        total,
        totalPages: Math.ceil(total / perPageNum),
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// GET /scouts/shortlists - List shortlists
router.get('/shortlists', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
    if (!scoutProfile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Scout profile not found' },
      });
    }

    const shortlists = await prisma.shortlist.findMany({
      where: { scoutId: scoutProfile.id },
      include: {
        players: {
          include: {
            player: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: shortlists.map((s: any) => ({
        id: s.id,
        name: s.name,
        playerCount: s.players.length,
        players: s.players.map((sp: any) => ({
          id: sp.id,
          playerId: sp.playerId,
          notes: sp.notes,
          addedAt: sp.addedAt,
          player: {
            id: sp.player.id,
            fullName: sp.player.fullName,
            primaryPosition: sp.player.primaryPosition,
            city: sp.player.city,
            latestTalentScore: sp.player.latestTalentScore,
            photoUrl: sp.player.photoUrl,
          },
        })),
        createdAt: s.createdAt,
      })),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// POST /scouts/shortlists - Create shortlist
router.post('/shortlists', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const { name } = req.body;
    const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
    if (!scoutProfile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Scout profile not found' },
      });
    }

    const shortlist = await prisma.shortlist.create({
      data: { scoutId: scoutProfile.id, name },
    });

    return res.status(201).json({ success: true, data: shortlist });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// POST /scouts/shortlists/:id/players - Add player to shortlist
router.post('/shortlists/:id/players', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const { playerId, notes } = req.body;

    const entry = await prisma.shortlistPlayer.create({
      data: {
        shortlistId: req.params.id,
        playerId,
        notes: notes || null,
      },
    });

    // Notify the player
    const player = await prisma.playerProfile.findUnique({ where: { id: playerId } });
    const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
    if (player && scoutProfile) {
      await prisma.notification.create({
        data: {
          userId: player.userId,
          type: 'SHORTLISTED',
          title: 'Added to Shortlist',
          message: `A scout from ${scoutProfile.organization || 'an organization'} added you to their shortlist`,
          data: JSON.stringify({ scoutId: scoutProfile.id }),
        },
      });
    }

    return res.status(201).json({ success: true, data: entry });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: { code: 'CONFLICT', message: 'Player already in this shortlist' },
      });
    }
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// DELETE /scouts/shortlists/:shortlistId/players/:playerId
router.delete('/shortlists/:shortlistId/players/:playerId', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    await prisma.shortlistPlayer.deleteMany({
      where: {
        shortlistId: req.params.shortlistId,
        playerId: req.params.playerId,
      },
    });
    return res.status(204).send();
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// DELETE /scouts/shortlists/:id
router.delete('/shortlists/:id', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    await prisma.shortlist.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// POST /scouts/saved-searches
router.post('/saved-searches', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, filters, emailDigest } = req.body;
    const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
    if (!scoutProfile) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Scout profile not found' } });
    }

    const search = await prisma.savedSearch.create({
      data: {
        scoutId: scoutProfile.id,
        name,
        filters: JSON.stringify(filters),
        emailDigest: emailDigest || false,
      },
    });

    return res.status(201).json({ success: true, data: search });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
});

// GET /scouts/saved-searches
router.get('/saved-searches', authenticate, requireRole('SCOUT'), async (req: AuthRequest, res: Response) => {
  try {
    const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
    if (!scoutProfile) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Scout profile not found' } });
    }

    const searches = await prisma.savedSearch.findMany({
      where: { scoutId: scoutProfile.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: searches.map((s: any) => ({
        ...s,
        filters: JSON.parse(s.filters),
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
});

export { router as scoutRouter };
