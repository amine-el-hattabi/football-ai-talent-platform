import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.middleware';

const prisma = new PrismaClient();
const router = Router();

// POST /videos/upload - Create video record and simulate upload
router.post('/upload', authenticate, requireRole('PLAYER'), async (req: AuthRequest, res: Response) => {
  try {
    const { fileName, matchDate, jerseyNumber, opponent, competition, matchHalf, durationSeconds } = req.body;

    if (!fileName || !matchDate || !jerseyNumber) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'fileName, matchDate, and jerseyNumber are required' },
      });
    }

    const profile = await prisma.playerProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Player profile not found' },
      });
    }

    const video = await prisma.video.create({
      data: {
        playerId: profile.id,
        fileName,
        matchDate: new Date(matchDate),
        jerseyNumber: parseInt(jerseyNumber),
        opponent: opponent || null,
        competition: competition || null,
        matchHalf: matchHalf || 'FULL',
        durationSeconds: durationSeconds || 2700,
        status: 'QUEUED',
      },
    });

    // Simulate async AI processing (mock)
    simulateAnalysis(video.id, profile.id, profile.primaryPosition);

    return res.status(201).json({
      success: true,
      data: {
        videoId: video.id,
        status: 'QUEUED',
        estimatedProcessingMinutes: 2,
        queuePosition: 1,
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// GET /videos - List player's videos
router.get('/', authenticate, requireRole('PLAYER'), async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.playerProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Player profile not found' },
      });
    }

    const videos = await prisma.video.findMany({
      where: { playerId: profile.id },
      include: { analysis: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: videos.map((v: any) => ({
        ...v,
        analysis: v.analysis ? {
          ...v.analysis,
          metrics: v.analysis.metrics ? JSON.parse(v.analysis.metrics) : null,
          subScores: v.analysis.subScores ? JSON.parse(v.analysis.subScores) : null,
          highlightClips: v.analysis.highlightClips ? JSON.parse(v.analysis.highlightClips) : null,
          events: v.analysis.events ? JSON.parse(v.analysis.events) : null,
        } : null,
      })),
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// GET /videos/:id - Get video details
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const video = await prisma.video.findUnique({
      where: { id: req.params.id },
      include: { analysis: true },
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Video not found' },
      });
    }

    return res.json({
      success: true,
      data: {
        ...video,
        analysis: video.analysis ? {
          ...video.analysis,
          metrics: video.analysis.metrics ? JSON.parse(video.analysis.metrics) : null,
          subScores: video.analysis.subScores ? JSON.parse(video.analysis.subScores) : null,
          highlightClips: video.analysis.highlightClips ? JSON.parse(video.analysis.highlightClips) : null,
          events: video.analysis.events ? JSON.parse(video.analysis.events) : null,
        } : null,
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// DELETE /videos/:id
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.video.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message },
    });
  }
});

// Mock AI analysis simulation
async function simulateAnalysis(videoId: string, playerId: string, position: string) {
  // Create pending analysis
  const analysis = await prisma.analysis.create({
    data: {
      videoId,
      playerId,
      status: 'PROCESSING',
      startedAt: new Date(),
    },
  });

  await prisma.video.update({
    where: { id: videoId },
    data: { status: 'PROCESSING' },
  });

  // Simulate processing delay (10 seconds for demo)
  setTimeout(async () => {
    try {
      const r = () => Math.floor(Math.random() * 30) + 50;

      let talentScore: number;
      let label: string;
      let metrics: any;
      let subScores: any;
      let highlightClips: any[];
      let events: any[];

      if (position === 'GK') {
        // ── Goalkeeper-specific analysis ──
        const shotsOnTargetFaced = Math.floor(Math.random() * 6) + 3; // 3-8
        const totalSaves = Math.floor(shotsOnTargetFaced * (Math.random() * 0.3 + 0.55)); // 55-85% saved
        const goalsConceded = shotsOnTargetFaced - totalSaves;
        const cleanSheet = goalsConceded === 0;
        const savePct = parseFloat(((totalSaves / shotsOnTargetFaced) * 100).toFixed(1));
        const oneVsOneFaced = Math.floor(Math.random() * 3) + 1;
        const oneVsOneWon = Math.floor(Math.random() * (oneVsOneFaced + 1));
        const oneVsOneSuccessRate = parseFloat(((oneVsOneWon / oneVsOneFaced) * 100).toFixed(1));
        const crossesClaimed = Math.floor(Math.random() * 5) + 2;
        const punches = Math.floor(Math.random() * 3);
        const aerialSuccessRate = parseFloat(((crossesClaimed / (crossesClaimed + punches + Math.floor(Math.random() * 2))) * 100).toFixed(1));
        const distributionAccuracy = parseFloat((Math.random() * 25 + 60).toFixed(1)); // 60-85%
        const longPassAccuracy = parseFloat((Math.random() * 30 + 45).toFixed(1)); // 45-75%
        const sweeperActions = Math.floor(Math.random() * 5) + 1;

        metrics = {
          isGK: true,
          totalSaves,
          shotsOnTargetFaced,
          savePct,
          goalsConceded,
          cleanSheet,
          oneVsOneFaced,
          oneVsOneWon,
          oneVsOneSuccessRate,
          crossesClaimed,
          punches,
          aerialSuccessRate,
          distributionAccuracy,
          longPassAccuracy,
          sweeperActions,
        };

        // GK radar sub-scores (each 0-100)
        const shotStoppingScore = Math.min(100, Math.round(savePct * 1.1 + (Math.random() * 10 - 5)));
        const positioningScore = r();
        const aerialDominanceScore = Math.min(100, Math.round(aerialSuccessRate * 1.05 + (Math.random() * 10 - 5)));
        const distributionScore = Math.min(100, Math.round(distributionAccuracy * 1.1 + (Math.random() * 8 - 4)));
        const oneOnOneAbilityScore = Math.min(100, Math.round(oneVsOneSuccessRate * 0.9 + (Math.random() * 15)));
        const consistencyScore = r();

        // Talent Score GK = (Save% × 0.4) + (CleanSheet × 10) + (DistAcc × 0.2) + (1v1% × 0.2) + (Aerial% × 0.2)
        talentScore = Math.min(100, Math.round(
          savePct * 0.4 +
          (cleanSheet ? 10 : 0) +
          distributionAccuracy * 0.2 +
          oneVsOneSuccessRate * 0.2 +
          aerialSuccessRate * 0.2
        ));

        label = talentScore >= 86 ? 'Exceptional' :
                talentScore >= 71 ? 'Elite Potential' :
                talentScore >= 51 ? 'Advanced' :
                talentScore >= 31 ? 'Competitive' : 'Developing';

        subScores = {
          shotStoppingScore,
          positioningScore,
          aerialDominanceScore,
          distributionScore,
          oneOnOneAbilityScore,
          consistencyScore,
          label,
          position: 'GK',
        };

        highlightClips = [
          { type: 'save', timestampStart: 320, timestampEnd: 330, confidence: 0.88 },
          { type: 'save', timestampStart: 1120, timestampEnd: 1132, confidence: 0.85 },
          { type: '1v1_save', timestampStart: 1680, timestampEnd: 1695, confidence: 0.80 },
          { type: 'cross_claim', timestampStart: 2200, timestampEnd: 2210, confidence: 0.76 },
          { type: 'distribution', timestampStart: 560, timestampEnd: 572, confidence: 0.70 },
        ];

        events = [
          { type: 'save', timestamp: 325, confidence: 0.88 },
          { type: 'save', timestamp: 1125, confidence: 0.85 },
          { type: '1v1_save', timestamp: 1688, confidence: 0.80 },
          { type: 'goal_conceded', timestamp: 2050, confidence: 0.90 },
        ];

      } else {
        // ── Outfield player analysis ──
        const activityScore = r();
        const ballInvolvementScore = r();
        const offensiveScore = r();
        const consistencyScore = r();

        let weights = { activity: 0.25, ball: 0.30, offensive: 0.25, consistency: 0.20 };
        if (['CB', 'LB', 'RB'].includes(position)) {
          weights = { activity: 0.25, ball: 0.25, offensive: 0.15, consistency: 0.35 };
        } else if (['ST', 'CF', 'LW', 'RW'].includes(position)) {
          weights = { activity: 0.20, ball: 0.25, offensive: 0.35, consistency: 0.20 };
        }

        talentScore = Math.round(
          activityScore * weights.activity +
          ballInvolvementScore * weights.ball +
          offensiveScore * weights.offensive +
          consistencyScore * weights.consistency
        );

        label = talentScore >= 86 ? 'Exceptional' :
                talentScore >= 71 ? 'Elite Potential' :
                talentScore >= 51 ? 'Advanced' :
                talentScore >= 31 ? 'Competitive' : 'Developing';

        metrics = {
          isGK: false,
          totalDistanceMeters: Math.floor(Math.random() * 3000) + 3000,
          sprintCount: Math.floor(Math.random() * 15) + 5,
          ballPossessionPct: parseFloat((Math.random() * 12 + 3).toFixed(1)),
          shotsDetected: Math.floor(Math.random() * 5) + 1,
          goalsDetected: Math.floor(Math.random() * 3),
          passesAttempted: Math.floor(Math.random() * 25) + 10,
          successfulPasses: 0,
          topSpeedKmh: parseFloat((Math.random() * 8 + 24).toFixed(1)),
          activeTimePct: parseFloat((Math.random() * 20 + 60).toFixed(1)),
        };
        metrics.successfulPasses = Math.floor(metrics.passesAttempted * (Math.random() * 0.3 + 0.5));

        subScores = {
          activityScore,
          ballInvolvementScore,
          offensiveScore,
          consistencyScore,
          label,
          position,
        };

        highlightClips = [
          { type: 'goal', timestampStart: 1245, timestampEnd: 1260, confidence: 0.82 },
          { type: 'shot', timestampStart: 845, timestampEnd: 855, confidence: 0.75 },
          { type: 'sprint', timestampStart: 520, timestampEnd: 535, confidence: 0.70 },
          { type: 'pass', timestampStart: 1680, timestampEnd: 1690, confidence: 0.68 },
          { type: 'dribble', timestampStart: 2100, timestampEnd: 2115, confidence: 0.65 },
        ];

        events = [
          { type: 'shot', timestamp: 845, confidence: 0.75 },
          { type: 'goal', timestamp: 1248, confidence: 0.82 },
          { type: 'sprint', timestamp: 520, confidence: 0.70 },
          { type: 'pass', timestamp: 1680, confidence: 0.68 },
        ];
      }

      await prisma.analysis.update({
        where: { id: analysis.id },
        data: {
          status: 'COMPLETED',
          talentScore,
          metrics: JSON.stringify(metrics),
          subScores: JSON.stringify(subScores),
          highlightClips: JSON.stringify(highlightClips),
          events: JSON.stringify(events),
          framesProcessed: Math.floor(Math.random() * 5000) + 10000,
          processingTimeSeconds: Math.floor(Math.random() * 300) + 600,
          completedAt: new Date(),
        },
      });

      await prisma.video.update({
        where: { id: videoId },
        data: { status: 'ANALYZED' },
      });

      // Update player's latest talent score
      await prisma.playerProfile.update({
        where: { id: playerId },
        data: { latestTalentScore: talentScore },
      });

      // Create notification
      const player = await prisma.playerProfile.findUnique({ where: { id: playerId } });
      if (player) {
        await prisma.notification.create({
          data: {
            userId: player.userId,
            type: 'ANALYSIS_COMPLETE',
            title: 'Analysis Complete',
            message: `Your match analysis is ready! Score: ${talentScore}`,
            data: JSON.stringify({ videoId, analysisId: analysis.id }),
          },
        });
      }
    } catch (err) {
      console.error('Mock analysis error:', err);
      await prisma.analysis.update({
        where: { id: analysis.id },
        data: { status: 'FAILED', errorMessage: 'Mock analysis failed' },
      });
      await prisma.video.update({
        where: { id: videoId },
        data: { status: 'FAILED' },
      });
    }
  }, 10000); // 10 second delay
}

export { router as videoRouter };
