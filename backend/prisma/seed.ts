import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.profileView.deleteMany();
  await prisma.shortlistPlayer.deleteMany();
  await prisma.shortlist.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.analysis.deleteMany();
  await prisma.video.deleteMany();
  await prisma.playerProfile.deleteMany();
  await prisma.scoutProfile.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('password123', 12);

  // ── Admin ──
  await prisma.user.create({
    data: {
      email: 'admin@scoutlens.com',
      passwordHash: password,
      role: 'ADMIN',
      isVerified: true,
    },
  });
  console.log('✅ Admin: admin@scoutlens.com / password123');

  // ── Demo Players ──
  const players = [
    {
      email: 'ahmed@scoutlens.com',
      fullName: 'Ahmed Benali',
      dob: '2010-05-15',
      nationality: 'French',
      city: 'Paris',
      position: 'ST',
      foot: 'RIGHT',
      club: 'FC Paris Academy',
      height: 175,
      weight: 68,
      bio: 'Passionate striker with pace and clinical finishing. Dreams of playing in Ligue 1.',
      experience: 6,
    },
    {
      email: 'lucas@scoutlens.com',
      fullName: 'Lucas Martin',
      dob: '2011-08-22',
      nationality: 'French',
      city: 'Lyon',
      position: 'RW',
      foot: 'LEFT',
      club: 'OL Academy',
      height: 168,
      weight: 58,
      bio: 'Creative winger with exceptional dribbling skills and vision.',
      experience: 5,
    },
    {
      email: 'sofia@scoutlens.com',
      fullName: 'Sofia Rossi',
      dob: '2010-03-11',
      nationality: 'Italian',
      city: 'Nice',
      position: 'ST',
      foot: 'RIGHT',
      club: 'OGC Nice Youth',
      height: 170,
      weight: 62,
      bio: 'Technical striker with great positioning and aerial ability.',
      experience: 7,
    },
    {
      email: 'yuki@scoutlens.com',
      fullName: 'Yuki Tanaka',
      dob: '2011-01-30',
      nationality: 'Japanese',
      city: 'Paris',
      position: 'CAM',
      foot: 'BOTH',
      club: 'PSG Academy',
      height: 165,
      weight: 55,
      bio: 'Playmaker with incredible passing range and work rate.',
      experience: 4,
    },
    {
      email: 'omar@scoutlens.com',
      fullName: 'Omar Diallo',
      dob: '2010-11-05',
      nationality: 'Senegalese',
      city: 'Marseille',
      position: 'CB',
      foot: 'RIGHT',
      club: 'OM Academy',
      height: 182,
      weight: 75,
      bio: 'Commanding centre-back with leadership qualities and excellent reading of the game.',
      experience: 6,
    },
    {
      email: 'emma@scoutlens.com',
      fullName: 'Emma Williams',
      dob: '2011-06-18',
      nationality: 'British',
      city: 'London',
      position: 'CM',
      foot: 'RIGHT',
      club: 'Chelsea Youth',
      height: 163,
      weight: 56,
      bio: 'Box-to-box midfielder with stamina and technical ability.',
      experience: 5,
    },
    {
      email: 'mateo@scoutlens.com',
      fullName: 'Mateo Garcia',
      dob: '2010-09-25',
      nationality: 'Spanish',
      city: 'Bordeaux',
      position: 'LW',
      foot: 'RIGHT',
      club: 'Girondins Academy',
      height: 172,
      weight: 64,
      bio: 'Speedy winger who loves to cut inside and shoot.',
      experience: 5,
    },
    {
      email: 'noah@scoutlens.com',
      fullName: 'Noah Schmidt',
      dob: '2011-04-12',
      nationality: 'German',
      city: 'Strasbourg',
      position: 'GK',
      foot: 'RIGHT',
      club: 'RC Strasbourg Youth',
      height: 185,
      weight: 78,
      bio: 'Agile goalkeeper with excellent reflexes and shot-stopping ability.',
      experience: 4,
    },
    {
      email: 'fatima@scoutlens.com',
      fullName: 'Fatima El Amrani',
      dob: '2010-12-03',
      nationality: 'Moroccan',
      city: 'Toulouse',
      position: 'CDM',
      foot: 'LEFT',
      club: 'TFC Academy',
      height: 169,
      weight: 61,
      bio: 'Defensive midfielder with excellent tackling and distribution.',
      experience: 5,
    },
    {
      email: 'liam@scoutlens.com',
      fullName: 'Liam O\'Brien',
      dob: '2011-02-28',
      nationality: 'Irish',
      city: 'Lille',
      position: 'RB',
      foot: 'RIGHT',
      club: 'LOSC Academy',
      height: 174,
      weight: 66,
      bio: 'Energetic full-back who loves to get forward and deliver crosses.',
      experience: 4,
    },
  ];

  const playerProfiles = [];

  for (const p of players) {
    const user = await prisma.user.create({
      data: {
        email: p.email,
        passwordHash: password,
        role: 'PLAYER',
        isVerified: true,
      },
    });

    const profile = await prisma.playerProfile.create({
      data: {
        userId: user.id,
        fullName: p.fullName,
        dateOfBirth: new Date(p.dob),
        nationality: p.nationality,
        city: p.city,
        primaryPosition: p.position,
        preferredFoot: p.foot,
        currentClub: p.club,
        height: p.height,
        weight: p.weight,
        bio: p.bio,
        yearsExperience: p.experience,
        profileCompletion: 85,
      },
    });

    playerProfiles.push(profile);
    console.log(`✅ Player: ${p.email} / password123`);
  }

  // ── Create videos and analyses for each player ──
  for (const profile of playerProfiles) {
    const matchDates = [
      new Date('2026-03-06'),
      new Date('2026-03-13'),
      new Date('2026-03-20'),
    ];

    const opponents = ['FC Lyon U16', 'AS Monaco U16', 'PSG U16'];
    const competitions = ['Regional League', 'Youth Cup', 'Friendly'];

    for (let i = 0; i < 3; i++) {
      const r = () => Math.floor(Math.random() * 30) + 50;

      const video = await prisma.video.create({
        data: {
          playerId: profile.id,
          fileName: `match_${i + 1}.mp4`,
          matchDate: matchDates[i],
          jerseyNumber: profile.primaryPosition === 'GK' ? 1 : Math.floor(Math.random() * 20) + 1,
          opponent: opponents[i],
          competition: competitions[i],
          matchHalf: 'FULL',
          durationSeconds: 2700,
          status: 'ANALYZED',
        },
      });

      let talentScore: number;
      let label: string;
      let metrics: any;
      let subScores: any;
      let highlightClips: any[];

      if (profile.primaryPosition === 'GK') {
        // ── GK-specific seed data ──
        const shotsOnTargetFaced = Math.floor(Math.random() * 4) + 4; // 4-7
        const totalSaves = Math.floor(shotsOnTargetFaced * (Math.random() * 0.2 + 0.6)); // 60-80%
        const goalsConceded = shotsOnTargetFaced - totalSaves;
        const cleanSheet = goalsConceded === 0;
        const savePct = parseFloat(((totalSaves / shotsOnTargetFaced) * 100).toFixed(1));
        const oneVsOneFaced = Math.floor(Math.random() * 2) + 1;
        const oneVsOneWon = Math.floor(Math.random() * (oneVsOneFaced + 1));
        const oneVsOneSuccessRate = parseFloat(((oneVsOneWon / oneVsOneFaced) * 100).toFixed(1));
        const crossesClaimed = Math.floor(Math.random() * 4) + 2;
        const punches = Math.floor(Math.random() * 2);
        const aerialSuccessRate = parseFloat(((crossesClaimed / (crossesClaimed + punches + 1)) * 100).toFixed(1));
        const distributionAccuracy = parseFloat((Math.random() * 20 + 65).toFixed(1));
        const longPassAccuracy = parseFloat((Math.random() * 25 + 50).toFixed(1));
        const sweeperActions = Math.floor(Math.random() * 4) + 1;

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

        const shotStoppingScore = Math.min(100, Math.round(savePct * 1.1 + (Math.random() * 10 - 5)));
        const positioningScore = r();
        const aerialDominanceScore = Math.min(100, Math.round(aerialSuccessRate * 1.05 + (Math.random() * 10 - 5)));
        const distributionScore = Math.min(100, Math.round(distributionAccuracy * 1.1 + (Math.random() * 8 - 4)));
        const oneOnOneAbilityScore = Math.min(100, Math.round(oneVsOneSuccessRate * 0.9 + (Math.random() * 15)));
        const consistencyScore = r();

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
        ];

      } else {
        // ── Outfield seed data ──
        const activityScore = r();
        const ballInvolvementScore = r();
        const offensiveScore = r();
        const consistencyScore = r();

        talentScore = Math.round(
          activityScore * 0.25 + ballInvolvementScore * 0.30 +
          offensiveScore * 0.25 + consistencyScore * 0.20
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
          position: profile.primaryPosition,
        };

        highlightClips = [
          { type: 'goal', timestampStart: 1245, timestampEnd: 1260, confidence: 0.82 },
          { type: 'shot', timestampStart: 845, timestampEnd: 855, confidence: 0.75 },
          { type: 'sprint', timestampStart: 520, timestampEnd: 535, confidence: 0.70 },
          { type: 'pass', timestampStart: 1680, timestampEnd: 1690, confidence: 0.68 },
          { type: 'dribble', timestampStart: 2100, timestampEnd: 2115, confidence: 0.65 },
        ];
      }

      await prisma.analysis.create({
        data: {
          videoId: video.id,
          playerId: profile.id,
          status: 'COMPLETED',
          talentScore,
          metrics: JSON.stringify(metrics),
          subScores: JSON.stringify(subScores),
          highlightClips: JSON.stringify(highlightClips),
          events: JSON.stringify([
            { type: profile.primaryPosition === 'GK' ? 'save' : 'goal', timestamp: 1248, confidence: 0.82 },
            { type: profile.primaryPosition === 'GK' ? 'save' : 'shot', timestamp: 845, confidence: 0.75 },
          ]),
          framesProcessed: 13500,
          processingTimeSeconds: 850,
          startedAt: matchDates[i],
          completedAt: matchDates[i],
        },
      });

      // Update player's latest score (use the last analysis score)
      if (i === 2) {
        await prisma.playerProfile.update({
          where: { id: profile.id },
          data: { latestTalentScore: talentScore },
        });
      }
    }
  }

  // ── Demo Scouts ──
  const scouts = [
    {
      email: 'scout@scoutlens.com',
      fullName: 'Jean-Pierre Dupont',
      organization: 'Olympique Lyonnais Academy',
      title: 'Head Youth Scout',
      country: 'France',
    },
    {
      email: 'scout2@scoutlens.com',
      fullName: 'Sarah Chen',
      organization: 'Manchester City Academy',
      title: 'International Scout',
      country: 'United Kingdom',
    },
  ];

  for (const s of scouts) {
    const user = await prisma.user.create({
      data: {
        email: s.email,
        passwordHash: password,
        role: 'SCOUT',
        isVerified: true,
      },
    });

    const scoutProfile = await prisma.scoutProfile.create({
      data: {
        userId: user.id,
        fullName: s.fullName,
        organization: s.organization,
        title: s.title,
        country: s.country,
      },
    });

    // Create shortlists for first scout
    if (s.email === 'scout@scoutlens.com') {
      const shortlist = await prisma.shortlist.create({
        data: {
          scoutId: scoutProfile.id,
          name: 'U16 Strikers - Paris Region',
        },
      });

      // Add first two players to shortlist
      for (let i = 0; i < 2; i++) {
        await prisma.shortlistPlayer.create({
          data: {
            shortlistId: shortlist.id,
            playerId: playerProfiles[i].id,
            notes: i === 0 ? 'Excellent pace and finishing. Watch movement off the ball.' : 'Creative and quick. Good potential.',
          },
        });
      }
    }

    console.log(`✅ Scout: ${s.email} / password123`);
  }

  // ── Notifications for demo player ──
  const firstPlayer = playerProfiles[0];
  await prisma.notification.createMany({
    data: [
      {
        userId: firstPlayer.userId,
        type: 'ANALYSIS_COMPLETE',
        title: 'Analysis Complete',
        message: 'Your match analysis vs FC Lyon is ready! Score: 72',
        data: JSON.stringify({}),
        isRead: false,
      },
      {
        userId: firstPlayer.userId,
        type: 'PROFILE_VIEWED',
        title: 'Profile Viewed',
        message: 'A scout from Olympique Lyonnais viewed your profile',
        data: JSON.stringify({}),
        isRead: false,
      },
      {
        userId: firstPlayer.userId,
        type: 'SHORTLISTED',
        title: 'Added to Shortlist',
        message: 'A scout from Olympique Lyonnais added you to their shortlist!',
        data: JSON.stringify({}),
        isRead: true,
      },
    ],
  });

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Login credentials (all use password: password123):');
  console.log('   Admin:  admin@scoutlens.com');
  console.log('   Player: ahmed@scoutlens.com');
  console.log('   Scout:  scout@scoutlens.com');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
