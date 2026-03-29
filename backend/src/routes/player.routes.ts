import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.middleware';

const prisma = new PrismaClient();
const router = Router();

// GET /players/me - Get authenticated player's profile
router.get('/me', authenticate, requireRole('PLAYER'), async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.playerProfile.findUnique({
      where: { userId: req.user!.id },
      include: {
        videos: { orderBy: { createdAt: 'desc' }, take: 5 },
        analyses: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Player profile not found' },
      });
    }

    const age = Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));

    return res.json({
      success: true,
      data: {
        ...profile,
        age,
        analyses: profile.analyses.map((a: any) => ({
          ...a,
          metrics: a.metrics ? JSON.parse(a.metrics) : null,
          subScores: a.subScores ? JSON.parse(a.subScores) : null,
          highlightClips: a.highlightClips ? JSON.parse(a.highlightClips) : null,
          events: a.events ? JSON.parse(a.events) : null,
        })),
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// PUT /players/me - Update player profile
router.put('/me', authenticate, requireRole('PLAYER'), async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, dateOfBirth, nationality, city, height, weight,
            preferredFoot, primaryPosition, secondaryPosition, currentClub,
            yearsExperience, bio } = req.body;

    const updateData: any = {};
    if (fullName) updateData.fullName = fullName;
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (nationality) updateData.nationality = nationality;
    if (city) updateData.city = city;
    if (height !== undefined) updateData.height = height;
    if (weight !== undefined) updateData.weight = weight;
    if (preferredFoot) updateData.preferredFoot = preferredFoot;
    if (primaryPosition) updateData.primaryPosition = primaryPosition;
    if (secondaryPosition !== undefined) updateData.secondaryPosition = secondaryPosition;
    if (currentClub !== undefined) updateData.currentClub = currentClub;
    if (yearsExperience !== undefined) updateData.yearsExperience = yearsExperience;
    if (bio !== undefined) updateData.bio = bio;

    // Calculate profile completion
    const profile = await prisma.playerProfile.findUnique({ where: { userId: req.user!.id } });
    if (profile) {
      const merged = { ...profile, ...updateData };
      let completion = 0;
      if (merged.fullName) completion += 15;
      if (merged.dateOfBirth) completion += 10;
      if (merged.nationality) completion += 10;
      if (merged.city) completion += 10;
      if (merged.preferredFoot) completion += 10;
      if (merged.primaryPosition) completion += 10;
      if (merged.height) completion += 5;
      if (merged.weight) completion += 5;
      if (merged.currentClub) completion += 10;
      if (merged.bio) completion += 10;
      if (merged.photoUrl) completion += 5;
      updateData.profileCompletion = Math.min(completion, 100);
    }

    const updated = await prisma.playerProfile.update({
      where: { userId: req.user!.id },
      data: updateData,
    });

    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// GET /players/me/analyses - Get player's analysis history
router.get('/me/analyses', authenticate, requireRole('PLAYER'), async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.playerProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Player profile not found' },
      });
    }

    const analyses = await prisma.analysis.findMany({
      where: { playerId: profile.id },
      include: { video: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: analyses.map((a: any) => ({
        ...a,
        metrics: a.metrics ? JSON.parse(a.metrics) : null,
        subScores: a.subScores ? JSON.parse(a.subScores) : null,
        highlightClips: a.highlightClips ? JSON.parse(a.highlightClips) : null,
        events: a.events ? JSON.parse(a.events) : null,
      })),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// GET /players/:id - Get player's public profile (for scouts)
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.playerProfile.findUnique({
      where: { id: req.params.id },
      include: {
        analyses: {
          where: { status: 'COMPLETED' },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Player not found' },
      });
    }

    // Track profile view if scout
    if (req.user!.role === 'SCOUT') {
      const scoutProfile = await prisma.scoutProfile.findUnique({ where: { userId: req.user!.id } });
      if (scoutProfile) {
        await prisma.profileView.create({
          data: { playerId: profile.id, scoutId: scoutProfile.id },
        });
        await prisma.playerProfile.update({
          where: { id: profile.id },
          data: { totalProfileViews: { increment: 1 } },
        });
        // Create notification for player
        await prisma.notification.create({
          data: {
            userId: profile.userId,
            type: 'PROFILE_VIEWED',
            title: 'Profile Viewed',
            message: `A scout from ${scoutProfile.organization || 'an organization'} viewed your profile`,
            data: JSON.stringify({ scoutId: scoutProfile.id }),
          },
        });
      }
    }

    const age = Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    const scoreTrend = profile.analyses.map((a: any) => a.talentScore).reverse();

    return res.json({
      success: true,
      data: {
        id: profile.id,
        fullName: profile.fullName,
        age,
        nationality: profile.nationality,
        city: profile.city,
        height: profile.height,
        weight: profile.weight,
        preferredFoot: profile.preferredFoot,
        primaryPosition: profile.primaryPosition,
        secondaryPosition: profile.secondaryPosition,
        currentClub: profile.currentClub,
        yearsExperience: profile.yearsExperience,
        bio: profile.bio,
        photoUrl: profile.photoUrl,
        latestTalentScore: profile.latestTalentScore,
        totalProfileViews: profile.totalProfileViews,
        scoreTrend,
        analyses: profile.analyses.map((a: any) => ({
          id: a.id,
          talentScore: a.talentScore,
          subScores: a.subScores ? JSON.parse(a.subScores) : null,
          metrics: a.metrics ? JSON.parse(a.metrics) : null,
          highlightClips: a.highlightClips ? JSON.parse(a.highlightClips) : null,
          heatmapUrl: a.heatmapUrl,
          completedAt: a.completedAt,
        })),
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

export { router as playerRouter };
