# 06 — Database Schema

## Overview

ScoutLens uses **PostgreSQL 16** as the primary relational database, managed via **Prisma ORM** with TypeScript. The schema is designed for:

- Multi-role user system (player, scout, admin)
- Video lifecycle tracking (upload → processing → analyzed)
- Structured AI analysis results
- Scout discovery and shortlisting
- Notification management

---

## Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────────┐       ┌─────────────────┐
│    User      │       │  PlayerProfile   │       │     Video       │
├──────────────┤       ├──────────────────┤       ├─────────────────┤
│ id (PK)      │──1:1──│ userId (FK)      │       │ id (PK)         │
│ email        │       │ fullName         │──1:N──│ playerId (FK)   │
│ passwordHash │       │ dateOfBirth      │       │ s3Key           │
│ role         │       │ nationality      │       │ status          │
│ isVerified   │       │ city             │       │ matchDate       │
│ createdAt    │       │ position         │       │ jerseyNumber    │
│ updatedAt    │       │ secondaryPos     │       │ opponent        │
└──────┬───────┘       │ preferredFoot    │       │ duration        │
       │               │ height           │       │ createdAt       │
       │               │ weight           │       └────────┬────────┘
       │               │ currentClub      │                │
       │               │ experience       │                │ 1:1 (per analysis)
       │               │ bio              │                │
       │               │ photoUrl         │       ┌────────▼────────┐
       │               │ talentScore      │       │    Analysis     │
       │               │ profileViews     │       ├─────────────────┤
       │               └──────────────────┘       │ id (PK)         │
       │                                          │ videoId (FK)    │
       │                                          │ playerId (FK)   │
       │       ┌──────────────────┐               │ status          │
       │       │  ScoutProfile    │               │ metrics (JSON)  │
       ├──1:1──│ userId (FK)      │               │ talentScore     │
       │       │ fullName         │               │ subScores (JSON)│
       │       │ organization     │               │ highlightsUrl[] │
       │       │ title            │               │ heatmapUrl      │
       │       │ country          │               │ version         │
       │       │ phone            │               │ processedAt     │
       │       └──────┬───────────┘               │ errorMessage    │
       │              │                           │ createdAt       │
       │              │                           └─────────────────┘
       │              │
       │              │ 1:N
       │       ┌──────▼───────────┐
       │       │    Shortlist     │
       │       ├──────────────────┤       ┌─────────────────┐
       │       │ id (PK)          │       │ ShortlistPlayer │
       │       │ scoutId (FK)     │       ├─────────────────┤
       │       │ name             │──1:N──│ shortlistId(FK) │
       │       │ createdAt        │       │ playerId (FK)   │
       │       └──────────────────┘       │ notes           │
       │                                  │ addedAt         │
       │                                  └─────────────────┘
       │
       │       ┌──────────────────┐
       ├──1:N──│  Notification    │
       │       ├──────────────────┤
       │       │ id (PK)          │
       │       │ userId (FK)      │       ┌─────────────────┐
       │       │ type             │       │  SavedSearch    │
       │       │ title            │       ├─────────────────┤
       │       │ message          │       │ id (PK)         │
       │       │ data (JSON)      │       │ scoutId (FK)    │
       │       │ isRead           │       │ name            │
       │       │ createdAt        │       │ filters (JSON)  │
       │       └──────────────────┘       │ emailDigest     │
       │                                  │ createdAt       │
       │       ┌──────────────────┐       └─────────────────┘
       └──1:N──│  ProfileView    │
               ├──────────────────┤
               │ id (PK)          │
               │ playerId (FK)    │
               │ scoutId (FK)     │
               │ viewedAt         │
               └──────────────────┘
```

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ──────────────────────────────────────
// ENUMS
// ──────────────────────────────────────

enum UserRole {
  PLAYER
  SCOUT
  ADMIN
}

enum FootPreference {
  LEFT
  RIGHT
  BOTH
}

enum Position {
  GK
  CB
  LB
  RB
  CDM
  CM
  CAM
  LW
  RW
  ST
  CF
}

enum VideoStatus {
  UPLOADING
  UPLOADED
  QUEUED
  PROCESSING
  ANALYZED
  FAILED
}

enum AnalysisStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum MatchHalf {
  FIRST
  SECOND
  FULL
}

enum NotificationType {
  ANALYSIS_COMPLETE
  ANALYSIS_FAILED
  PROFILE_VIEWED
  SHORTLISTED
  NEW_MATCHES
  SYSTEM
}

// ──────────────────────────────────────
// USER & AUTH
// ──────────────────────────────────────

model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String
  role          UserRole
  isVerified    Boolean  @default(false)
  isActive      Boolean  @default(true)
  
  // Parental consent (for minors)
  guardianEmail   String?
  guardianConsent Boolean @default(false)
  
  // Timestamps
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  lastLoginAt   DateTime?
  
  // Relations
  playerProfile PlayerProfile?
  scoutProfile  ScoutProfile?
  notifications Notification[]
  
  // Refresh tokens
  refreshTokens RefreshToken[]
  
  @@index([email])
  @@index([role])
}

model RefreshToken {
  id        String   @id @default(uuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  @@index([token])
  @@index([userId])
}

// ──────────────────────────────────────
// PLAYER
// ──────────────────────────────────────

model PlayerProfile {
  id              String         @id @default(uuid())
  userId          String         @unique
  user            User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Personal info
  fullName        String
  dateOfBirth     DateTime
  nationality     String
  city            String
  
  // Physical attributes
  height          Int?           // in cm
  weight          Int?           // in kg
  
  // Football info
  preferredFoot   FootPreference
  primaryPosition Position
  secondaryPosition Position?
  currentClub     String?
  yearsExperience Int?
  bio             String?        @db.VarChar(500)
  
  // Media
  photoUrl        String?
  
  // Computed / cached fields
  latestTalentScore  Float?        @default(0)
  profileCompletion  Int           @default(0)  // 0-100
  totalProfileViews  Int           @default(0)
  
  // Timestamps
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt
  
  // Relations
  videos          Video[]
  analyses        Analysis[]
  shortlistEntries ShortlistPlayer[]
  profileViews    ProfileView[]  @relation("PlayerViews")
  
  @@index([primaryPosition])
  @@index([city])
  @@index([latestTalentScore])
  @@index([nationality])
  @@index([dateOfBirth])
}

// ──────────────────────────────────────
// SCOUT
// ──────────────────────────────────────

model ScoutProfile {
  id            String   @id @default(uuid())
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  fullName      String
  organization  String?
  title         String?
  country       String
  phone         String?
  
  // Timestamps
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  // Relations
  shortlists    Shortlist[]
  savedSearches SavedSearch[]
  profileViews  ProfileView[]  @relation("ScoutViews")
  
  @@index([country])
}

// ──────────────────────────────────────
// VIDEO
// ──────────────────────────────────────

model Video {
  id            String      @id @default(uuid())
  playerId      String
  player        PlayerProfile @relation(fields: [playerId], references: [id], onDelete: Cascade)
  
  // Storage
  s3Key         String      @unique
  s3Bucket      String      @default("scoutlens-raw-videos")
  fileSize      BigInt      // bytes
  mimeType      String
  
  // Video metadata
  durationSeconds Int
  width         Int
  height        Int
  
  // Match metadata
  matchDate     DateTime
  jerseyNumber  Int
  opponent      String?
  competition   String?
  matchHalf     MatchHalf   @default(FULL)
  
  // Processing
  status        VideoStatus @default(UPLOADING)
  errorMessage  String?
  retryCount    Int         @default(0)
  
  // File hash for duplicate detection
  fileHash      String?
  
  // Timestamps
  uploadedAt    DateTime?
  queuedAt      DateTime?
  processingStartedAt DateTime?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  // Relations
  analysis      Analysis?
  
  @@index([playerId])
  @@index([status])
  @@index([fileHash])
  @@index([createdAt])
}

// ──────────────────────────────────────
// ANALYSIS
// ──────────────────────────────────────

model Analysis {
  id            String         @id @default(uuid())
  videoId       String         @unique
  video         Video          @relation(fields: [videoId], references: [id], onDelete: Cascade)
  playerId      String
  player        PlayerProfile  @relation(fields: [playerId], references: [id], onDelete: Cascade)
  
  // Status
  status        AnalysisStatus @default(PENDING)
  errorMessage  String?
  
  // AI Pipeline metadata
  analysisVersion String       @default("1.0.0")
  framesProcessed Int          @default(0)
  processingTimeSeconds Int?
  
  // Core metrics (structured JSON for flexibility)
  metrics       Json?
  // Expected shape:
  // {
  //   "totalDistanceMeters": 4200,
  //   "sprintCount": 12,
  //   "ballPossessionPct": 8.5,
  //   "shotsDetected": 3,
  //   "goalsDetected": 1,
  //   "passesAttempted": 22,
  //   "successfulPasses": 15,
  //   "topSpeedKmh": 28.5,
  //   "activeTimePct": 72.3
  // }
  
  // Talent Score
  talentScore    Float?
  subScores      Json?
  // Expected shape:
  // {
  //   "activityScore": 68,
  //   "ballInvolvementScore": 78,
  //   "offensiveScore": 74,
  //   "consistencyScore": 65,
  //   "label": "Advanced",
  //   "ageGroup": "U16",
  //   "position": "ST"
  // }
  
  // Media outputs
  highlightClips Json?
  // Expected shape: 
  // [
  //   {
  //     "type": "goal",
  //     "timestampStart": 1245,
  //     "timestampEnd": 1253,
  //     "s3Key": "highlights/uuid/clip_0.mp4",
  //     "confidence": 0.82
  //   }
  // ]
  
  heatmapUrl     String?
  
  // Events detected (raw event log)
  events         Json?
  // Expected shape:
  // [
  //   {"type": "shot", "frameIdx": 6225, "timestamp": 1245, "confidence": 0.75},
  //   {"type": "goal", "frameIdx": 6240, "timestamp": 1248, "confidence": 0.82}
  // ]
  
  // Timestamps
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  
  @@index([playerId])
  @@index([status])
  @@index([talentScore])
  @@index([createdAt])
}

// ──────────────────────────────────────
// SCOUT FEATURES
// ──────────────────────────────────────

model Shortlist {
  id        String   @id @default(uuid())
  scoutId   String
  scout     ScoutProfile @relation(fields: [scoutId], references: [id], onDelete: Cascade)
  
  name      String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  players   ShortlistPlayer[]
  
  @@index([scoutId])
}

model ShortlistPlayer {
  id          String   @id @default(uuid())
  shortlistId String
  shortlist   Shortlist @relation(fields: [shortlistId], references: [id], onDelete: Cascade)
  playerId    String
  player      PlayerProfile @relation(fields: [playerId], references: [id])
  
  notes       String?  @db.VarChar(500)
  
  addedAt     DateTime @default(now())
  
  @@unique([shortlistId, playerId])  // Can't add same player twice to a list
  @@index([playerId])
}

model SavedSearch {
  id          String   @id @default(uuid())
  scoutId     String
  scout       ScoutProfile @relation(fields: [scoutId], references: [id], onDelete: Cascade)
  
  name        String
  filters     Json
  // Expected shape:
  // {
  //   "positions": ["ST", "CF"],
  //   "ageMin": 14,
  //   "ageMax": 16,
  //   "scoreMin": 50,
  //   "scoreMax": 100,
  //   "location": "Paris",
  //   "radiusKm": 50,
  //   "foot": "RIGHT"
  // }
  
  emailDigest Boolean @default(false)  // Send weekly email digest
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([scoutId])
}

model ProfileView {
  id        String   @id @default(uuid())
  playerId  String
  player    PlayerProfile @relation("PlayerViews", fields: [playerId], references: [id], onDelete: Cascade)
  scoutId   String
  scout     ScoutProfile  @relation("ScoutViews", fields: [scoutId], references: [id], onDelete: Cascade)
  
  viewedAt  DateTime @default(now())
  
  @@index([playerId])
  @@index([scoutId])
  @@index([viewedAt])
}

// ──────────────────────────────────────
// NOTIFICATIONS
// ──────────────────────────────────────

model Notification {
  id        String           @id @default(uuid())
  userId    String
  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  type      NotificationType
  title     String
  message   String
  data      Json?            // Additional context (e.g., videoId, scoutId)
  
  isRead    Boolean          @default(false)
  readAt    DateTime?
  
  createdAt DateTime         @default(now())
  
  @@index([userId, isRead])
  @@index([userId, createdAt])
}

// ──────────────────────────────────────
// SYSTEM / ADMIN
// ──────────────────────────────────────

model SystemLog {
  id        String   @id @default(uuid())
  level     String   // INFO, WARN, ERROR
  source    String   // api, ai-pipeline, scheduler
  message   String
  metadata  Json?
  
  createdAt DateTime @default(now())
  
  @@index([level])
  @@index([source])
  @@index([createdAt])
}
```

---

## Index Strategy

### Query Patterns & Supporting Indexes

| Query Pattern | Tables | Index |
|---|---|---|
| Login by email | User | `User.email` (unique) |
| List player videos | Video | `Video.playerId` |
| Find queued videos (worker) | Video | `Video.status` |
| Scout search by position | PlayerProfile | `PlayerProfile.primaryPosition` |
| Scout search by score range | PlayerProfile | `PlayerProfile.latestTalentScore` |
| Scout search by location | PlayerProfile | `PlayerProfile.city` |
| Scout search by age | PlayerProfile | `PlayerProfile.dateOfBirth` |
| Get unread notifications | Notification | `Notification(userId, isRead)` |
| Duplicate video detection | Video | `Video.fileHash` |
| Player analysis history | Analysis | `Analysis.playerId` |

### Composite Indexes (Phase 2)

```sql
-- For scout search combining position + score + age
CREATE INDEX idx_player_search ON "PlayerProfile" 
  ("primaryPosition", "latestTalentScore" DESC, "dateOfBirth");

-- For notification feeds  
CREATE INDEX idx_notification_feed ON "Notification" 
  ("userId", "createdAt" DESC) WHERE "isRead" = false;
```

---

## Data Volume Estimates (Month 6)

| Table | Rows | Growth Rate | Avg Row Size | Total Size |
|---|---|---|---|---|
| User | 5,500 | 200/week | 250 B | 1.4 MB |
| PlayerProfile | 5,000 | 180/week | 500 B | 2.5 MB |
| ScoutProfile | 500 | 20/week | 300 B | 150 KB |
| Video | 5,000 | 200/week | 400 B | 2 MB |
| Analysis | 4,500 | 200/week | 5 KB (JSON) | 22.5 MB |
| Notification | 50,000 | 3,000/week | 200 B | 10 MB |
| ProfileView | 100,000 | 5,000/week | 100 B | 10 MB |
| Shortlist | 1,000 | 50/week | 100 B | 100 KB |
| ShortlistPlayer | 5,000 | 200/week | 150 B | 750 KB |
| **Total** | **~171,000** | | | **~50 MB** |

PostgreSQL handles this volume trivially. No sharding or read replicas needed for MVP.

---

## Migration Strategy

### Initial Setup

```bash
# Generate Prisma client
npx prisma generate

# Create initial migration
npx prisma migrate dev --name init

# Seed development database
npx prisma db seed
```

### Seed Data

```typescript
// prisma/seed.ts
import { PrismaClient, UserRole, Position, FootPreference } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123!', 12);
  await prisma.user.create({
    data: {
      email: 'admin@scoutlens.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });

  // Create demo player
  const playerPassword = await bcrypt.hash('player123!', 12);
  const player = await prisma.user.create({
    data: {
      email: 'demo.player@scoutlens.com',
      passwordHash: playerPassword,
      role: UserRole.PLAYER,
      isVerified: true,
      playerProfile: {
        create: {
          fullName: 'Ahmed Benali',
          dateOfBirth: new Date('2010-05-15'),
          nationality: 'French',
          city: 'Paris',
          preferredFoot: FootPreference.RIGHT,
          primaryPosition: Position.ST,
          currentClub: 'FC Paris Academy',
          height: 175,
          weight: 68,
          bio: 'Passionate striker with pace and clinical finishing.',
          profileCompletion: 85,
          latestTalentScore: 72,
        },
      },
    },
  });

  // Create demo scout
  const scoutPassword = await bcrypt.hash('scout123!', 12);
  await prisma.user.create({
    data: {
      email: 'demo.scout@scoutlens.com',
      passwordHash: scoutPassword,
      role: UserRole.SCOUT,
      isVerified: true,
      scoutProfile: {
        create: {
          fullName: 'Jean-Pierre Martin',
          organization: 'Olympique Lyonnais Academy',
          title: 'Youth Scout',
          country: 'France',
        },
      },
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

---

## Backup Strategy

| Schedule | Type | Retention | Method |
|---|---|---|---|
| Every 5 minutes | WAL archiving | 7 days | RDS automated |
| Daily at 02:00 UTC | Full snapshot | 30 days | RDS automated |
| Weekly | Cross-region copy | 90 days | AWS Backup |

### Point-in-Time Recovery
- RDS supports PITR to any second within the retention window
- RPO (Recovery Point Objective): < 5 minutes
- RTO (Recovery Time Objective): < 30 minutes
