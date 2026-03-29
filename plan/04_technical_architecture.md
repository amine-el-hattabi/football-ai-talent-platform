# 04 — Technical Architecture

## Architecture Overview

ScoutLens uses a **modular monolith** backend (fast to build, easy to split later) with a **decoupled AI processing pipeline** that runs asynchronously on GPU-enabled workers.

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│                                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐    │
│  │  Next.js    │  │  PWA (Phase  │  │  Admin Panel         │    │
│  │  Web App    │  │  2)          │  │  (Same Next.js app)  │    │
│  └──────┬──────┘  └──────────────┘  └──────────┬───────────┘    │
│         │                                       │                │
└─────────┼───────────────────────────────────────┼────────────────┘
          │ HTTPS (REST API)                      │
          ▼                                       ▼
┌──────────────────────────────────────────────────────────────────┐
│                     API GATEWAY / LOAD BALANCER                  │
│                     (AWS ALB or Nginx)                           │
└──────────┬──────────────────────────────────────┬────────────────┘
           │                                      │
           ▼                                      ▼
┌─────────────────────┐              ┌─────────────────────────┐
│   BACKEND API       │              │   STATIC ASSETS / CDN   │
│   (Node.js +        │              │   (CloudFront + S3)     │
│    Express.js)      │              └─────────────────────────┘
│                     │
│   - Auth routes     │
│   - Player routes   │
│   - Video routes    │
│   - Scout routes    │
│   - Admin routes    │
│   - Notification    │
│     routes          │
│                     │
└──────┬──────┬───────┘
       │      │
       │      │ Publishes job
       │      ▼
       │  ┌──────────────┐      ┌──────────────────────────────┐
       │  │  Message      │      │   AI PROCESSING WORKER       │
       │  │  Queue        │─────→│   (Python, GPU Instance)     │
       │  │  (Redis /     │      │                              │
       │  │   AWS SQS)    │      │   - Frame Extraction         │
       │  └──────────────┘      │   - YOLOv8 Detection         │
       │                         │   - ByteTrack Tracking       │
       │                         │   - Event Detection          │
       │                         │   - Score Calculation         │
       │                         │   - Highlight Extraction      │
       │                         │                              │
       │                         └──────────┬───────────────────┘
       │                                    │
       │         ┌──────────────────────────┤
       │         │                          │
       ▼         ▼                          ▼
┌─────────────────────┐        ┌──────────────────────┐
│   PostgreSQL        │        │   AWS S3              │
│   (Primary DB)      │        │   (Object Storage)    │
│                     │        │                       │
│   - Users           │        │   - Raw videos        │
│   - Profiles        │        │   - Processed videos  │
│   - Videos          │        │   - Highlight clips   │
│   - Analyses        │        │   - Heatmap images    │
│   - Notifications   │        │   - Profile photos    │
│   - Shortlists      │        │   - Extracted frames  │
└─────────────────────┘        │     (temporary)       │
                               └──────────────────────┘
```

---

## Technology Stack

### Frontend

| Component | Technology | Rationale |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | SSR for SEO, API routes, great DX, React ecosystem |
| **Language** | TypeScript | Type safety, better refactoring, team scalability |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid UI development, consistent design system |
| **State Management** | React Query (TanStack Query) | Server state caching, automatic refetching |
| **Charts** | Recharts | Radar charts, line charts for score trends |
| **Video Player** | Video.js | Robust HTML5 video with custom controls |
| **Forms** | React Hook Form + Zod | Validation, performance, DX |
| **File Upload** | tus-js-client | Resumable uploads for large video files |

### Backend

| Component | Technology | Rationale |
|---|---|---|
| **Runtime** | Node.js 20 LTS | JavaScript ecosystem synergy with frontend |
| **Framework** | Express.js | Lightweight, flexible, massive ecosystem |
| **Language** | TypeScript | Shared types with frontend |
| **ORM** | Prisma | Type-safe DB queries, migrations, great DX |
| **Auth** | JWT (jsonwebtoken) + bcrypt | Standard, stateless, scalable |
| **Validation** | Zod | Shared validation schemas with frontend |
| **File Upload** | tus-node-server + AWS S3 SDK | Resumable uploads, direct-to-S3 |
| **Queue** | BullMQ (Redis-backed) | Job queues, retry logic, scheduling |
| **Email** | Resend (or SendGrid) | Transactional email, simple API |
| **Logging** | Pino | Structured JSON logging, fast |
| **API Docs** | Swagger / OpenAPI via tsoa | Auto-generated from types |

### AI Processing Pipeline

| Component | Technology | Rationale |
|---|---|---|
| **Language** | Python 3.11 | ML ecosystem, model support |
| **Object Detection** | YOLOv8 (Ultralytics) | SOTA real-time detection, pre-trained + fine-tunable |
| **Tracking** | ByteTrack | Best open-source multi-object tracker |
| **Video Processing** | OpenCV + FFmpeg | Frame extraction, video manipulation |
| **Pose Estimation** | MediaPipe (optional Phase 2) | Body pose for skill assessment |
| **ML Framework** | PyTorch | Model inference, GPU acceleration |
| **Task Consumer** | Celery or custom Redis consumer | Process jobs from queue |
| **Containerization** | Docker + NVIDIA Container Toolkit | Reproducible GPU environment |

### Database

| Component | Technology | Rationale |
|---|---|---|
| **Primary DB** | PostgreSQL 16 | Robust, scalable, JSON support, full-text search |
| **Cache** | Redis 7 | Session cache, job queue, rate limiting |
| **Search (Phase 2)** | Elasticsearch | Advanced player search and filtering |

### Infrastructure & Cloud

| Component | Technology | Rationale |
|---|---|---|
| **Cloud Provider** | AWS | Most mature, best GPU instance options |
| **Compute (API)** | AWS ECS Fargate or EC2 t3.medium | Serverless containers or simple VMs |
| **Compute (AI)** | AWS EC2 g4dn.xlarge (NVIDIA T4) | Cost-effective GPU for inference |
| **Object Storage** | AWS S3 | Videos, images, analysis artifacts |
| **CDN** | AWS CloudFront | Static assets, video streaming |
| **Database Hosting** | AWS RDS (PostgreSQL) | Managed, automated backups |
| **Cache Hosting** | AWS ElastiCache (Redis) | Managed Redis |
| **Container Registry** | AWS ECR | Docker image storage |
| **DNS** | AWS Route 53 or Cloudflare | DNS + DDoS protection |
| **SSL** | AWS ACM (free) | Managed SSL certificates |
| **Monitoring** | AWS CloudWatch + Sentry | Logs, metrics, error tracking |
| **CI/CD** | GitHub Actions | Automated build, test, deploy |

---

## Detailed Component Architecture

### 1. Frontend Architecture (Next.js)

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth group
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (player)/                 # Player group
│   │   ├── dashboard/page.tsx
│   │   ├── upload/page.tsx
│   │   ├── analysis/[id]/page.tsx
│   │   └── profile/edit/page.tsx
│   ├── (scout)/                  # Scout group
│   │   ├── dashboard/page.tsx
│   │   ├── discover/page.tsx
│   │   ├── shortlists/page.tsx
│   │   └── player/[id]/page.tsx
│   ├── (admin)/                  # Admin group
│   │   └── dashboard/page.tsx
│   ├── layout.tsx
│   └── page.tsx                  # Landing page
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── player/                   # Player-specific components
│   ├── scout/                    # Scout-specific components
│   ├── common/                   # Shared components
│   └── charts/                   # Chart components
├── lib/
│   ├── api.ts                    # API client (fetch wrapper)
│   ├── auth.ts                   # Auth utilities
│   ├── validations.ts            # Zod schemas
│   └── utils.ts                  # Utility functions
├── hooks/                       # Custom React hooks
├── types/                       # TypeScript type definitions
└── styles/                      # Global styles
```

### 2. Backend Architecture (Express.js)

```
src/
├── routes/
│   ├── auth.routes.ts
│   ├── player.routes.ts
│   ├── video.routes.ts
│   ├── analysis.routes.ts
│   ├── scout.routes.ts
│   ├── notification.routes.ts
│   └── admin.routes.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── player.controller.ts
│   ├── video.controller.ts
│   ├── analysis.controller.ts
│   ├── scout.controller.ts
│   ├── notification.controller.ts
│   └── admin.controller.ts
├── services/
│   ├── auth.service.ts
│   ├── player.service.ts
│   ├── video.service.ts
│   ├── analysis.service.ts
│   ├── s3.service.ts
│   ├── queue.service.ts
│   ├── email.service.ts
│   └── notification.service.ts
├── middleware/
│   ├── auth.middleware.ts        # JWT verification
│   ├── role.middleware.ts        # Role-based access
│   ├── rateLimit.middleware.ts   # Rate limiting
│   ├── validation.middleware.ts  # Zod validation
│   └── error.middleware.ts       # Global error handler
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── migrations/               # DB migrations
├── utils/
│   ├── logger.ts
│   ├── errors.ts                 # Custom error classes
│   └── constants.ts
├── jobs/
│   ├── videoAnalysis.job.ts      # BullMQ job processor
│   └── weeklyDigest.job.ts       # Scheduled scout digest
├── types/
│   └── index.ts
└── server.ts                     # Entry point
```

### 3. AI Pipeline Architecture (Python)

```
ai_pipeline/
├── main.py                       # Worker entry point
├── config.py                     # Configuration
├── pipeline/
│   ├── __init__.py
│   ├── orchestrator.py           # Main pipeline coordinator
│   ├── frame_extractor.py        # FFmpeg frame extraction
│   ├── detector.py               # YOLOv8 detection
│   ├── tracker.py                # ByteTrack tracking
│   ├── player_identifier.py      # Jersey number/color matching
│   ├── event_detector.py         # Shot/goal/pass detection
│   ├── metric_calculator.py      # Stats computation
│   ├── score_generator.py        # Talent Score formula
│   ├── highlight_extractor.py    # Key moment clip extraction
│   └── heatmap_generator.py      # Movement heatmap
├── models/
│   ├── yolov8_football.pt        # Fine-tuned YOLO model
│   └── download_models.py        # Model download script
├── utils/
│   ├── video_utils.py
│   ├── geometry.py               # Pitch mapping, distance calc
│   ├── s3_utils.py
│   └── db_utils.py
├── tests/
│   ├── test_detector.py
│   ├── test_tracker.py
│   └── test_pipeline.py
├── Dockerfile                    # GPU-enabled container
├── requirements.txt
└── docker-compose.yml
```

---

## Infrastructure Diagram

```
                    ┌──────────────────┐
                    │   Cloudflare     │
                    │   DNS + WAF      │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │   AWS ALB        │
                    │   (Load Balancer)│
                    └───┬──────────┬───┘
                        │          │
              ┌─────────▼──┐  ┌───▼──────────┐
              │  ECS Task  │  │  ECS Task    │
              │  (API #1)  │  │  (API #2)    │
              │  Node.js   │  │  Node.js     │
              └─────┬──────┘  └───┬──────────┘
                    │             │
         ┌──────────┴─────────────┘
         │
    ┌────▼─────┐    ┌────────────┐    ┌──────────────┐
    │  RDS     │    │  ElastiCache│   │  S3          │
    │ PostgreSQL│   │  Redis     │    │  Buckets     │
    │          │    │            │    │  - videos    │
    │          │    │  - Cache   │    │  - highlights│
    │          │    │  - Queue   │    │  - heatmaps  │
    │          │    │  - Sessions│    │  - photos    │
    └──────────┘    └─────┬──────┘    └──────────────┘
                          │
                    ┌─────▼──────────┐
                    │  EC2 g4dn.xl   │
                    │  AI Worker     │
                    │  (Python +     │
                    │   NVIDIA T4)   │
                    │                │
                    │  Polls Redis   │
                    │  queue for     │
                    │  analysis jobs │
                    └────────────────┘
```

---

## Data Flow: Video Upload to Analysis Result

```
Step 1: Client initiates resumable upload
        Browser → tus POST /api/upload → Backend creates upload session
        Backend → returns S3 pre-signed URL

Step 2: Client uploads chunks directly to S3
        Browser → S3 (chunked PATCH requests via tus)
        S3 → stores raw video in s3://scoutlens-raw-videos/{userId}/{videoId}.mp4

Step 3: Client notifies backend upload is complete
        Browser → POST /api/videos → Backend creates Video record (status: UPLOADED)

Step 4: Backend enqueues analysis job
        Backend → BullMQ → Redis queue: { videoId, userId, jerseyNumber, s3Key }
        Backend → updates Video status: QUEUED

Step 5: AI Worker picks up job
        Worker polls Redis → receives job
        Worker → downloads video from S3
        Worker → updates Video status: PROCESSING (via API callback)

Step 6: AI Pipeline processes video
        Frame extraction → Detection → Tracking → Events → Metrics → Score
        Worker → uploads highlights to S3
        Worker → uploads heatmap to S3

Step 7: AI Worker stores results
        Worker → POST /api/internal/analysis → Backend stores Analysis record
        Backend → updates Video status: ANALYZED

Step 8: Backend triggers notifications
        Backend → creates in-app notification
        Backend → queues email via Resend
        Player sees notification on next dashboard visit + receives email
```

---

## Environment Configuration

### Development

| Service | Setup |
|---|---|
| Frontend | `next dev` on localhost:3000 |
| Backend | `ts-node-dev` on localhost:4000 |
| Database | Docker: PostgreSQL on localhost:5432 |
| Redis | Docker: Redis on localhost:6379 |
| S3 | MinIO (S3-compatible) on localhost:9000 |
| AI Pipeline | Docker with CPU fallback (dev), or remote GPU |

### Staging

| Service | Infrastructure |
|---|---|
| Frontend | Vercel (free tier) or ECS |
| Backend | ECS Fargate (0.5 vCPU, 1GB) |
| Database | RDS db.t3.micro (free tier) |
| Redis | ElastiCache t3.micro |
| S3 | S3 Standard |
| AI Worker | EC2 g4dn.xlarge (spot instance) |

### Production

| Service | Infrastructure |
|---|---|
| Frontend | Vercel Pro or ECS + CloudFront |
| Backend | ECS Fargate (2× 1 vCPU, 2GB) |
| Database | RDS db.t3.medium (Multi-AZ Phase 2) |
| Redis | ElastiCache t3.small |
| S3 | S3 Standard + Lifecycle policies |
| AI Workers | 2× EC2 g4dn.xlarge (1 on-demand + 1 spot) |

---

## Cost Estimates (Monthly)

### MVP / Staging

| Service | Estimated Cost |
|---|---|
| ECS Fargate (API) | $15–30 |
| RDS PostgreSQL | $15 (free tier eligible) |
| ElastiCache Redis | $13 |
| S3 (500GB storage + transfer) | $15–25 |
| EC2 g4dn.xlarge (spot, 8h/day) | $50–80 |
| CloudFront CDN | $5–10 |
| Route 53 | $1 |
| Misc (monitoring, logs) | $10 |
| **Total** | **~$125–175/mo** |

### Production (Month 6, ~1000 users)

| Service | Estimated Cost |
|---|---|
| ECS Fargate (2 tasks) | $60–100 |
| RDS PostgreSQL (t3.medium) | $65 |
| ElastiCache Redis | $25 |
| S3 (5TB storage + transfer) | $120–150 |
| EC2 g4dn.xlarge (2 instances) | $300–500 |
| CloudFront CDN | $30–50 |
| Resend (email) | $20 |
| Sentry | $26 |
| Misc | $30 |
| **Total** | **~$700–1000/mo** |

---

## Security Architecture

```
┌─────────────────────────────────┐
│         Security Layers          │
│                                  │
│  Layer 1: Edge Protection        │
│  - Cloudflare WAF                │
│  - DDoS protection               │
│  - Rate limiting                  │
│                                  │
│  Layer 2: Transport Security     │
│  - TLS 1.3 everywhere            │
│  - HSTS headers                   │
│                                  │
│  Layer 3: Application Security   │
│  - JWT authentication             │
│  - RBAC (role-based access)       │
│  - Input validation (Zod)         │
│  - CORS whitelist                  │
│  - Helmet.js security headers     │
│                                  │
│  Layer 4: Data Security          │
│  - Encryption at rest (RDS, S3)   │
│  - S3 bucket policies (private)   │
│  - Pre-signed URLs for uploads    │
│  - PII minimization               │
│                                  │
│  Layer 5: Infrastructure         │
│  - VPC with private subnets       │
│  - Security groups (least priv.)  │
│  - IAM roles (no long-term keys)  │
│  - Secrets Manager for creds      │
└─────────────────────────────────┘
```

---

## Deployment Pipeline

```
Developer pushes to GitHub
       │
       ▼
GitHub Actions CI:
  1. Lint (ESLint, Prettier)
  2. Type check (tsc)
  3. Unit tests (Jest / Vitest)
  4. Build Docker images
  5. Push to ECR
       │
       ├── PR to `develop` → Deploy to Staging
       │
       └── Merge to `main` → Deploy to Production
                │
                ▼
          ECS rolling update
          (zero-downtime deployment)
```

### Branch Strategy

| Branch | Purpose | Deploy Target |
|---|---|---|
| `main` | Production-ready code | Production |
| `develop` | Integration branch | Staging |
| `feature/*` | Feature development | Local / PR preview |
| `hotfix/*` | Critical bug fixes | Production (fast-track) |
