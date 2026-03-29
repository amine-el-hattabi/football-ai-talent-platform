# 09 — Development Roadmap

## Overview

**12-week sprint plan** with 2-week sprints. Team of 3–4 engineers: 1 frontend, 1 backend, 1 AI/ML engineer, 1 full-stack/lead (overlapping).

Each sprint ends with a **demo** and a **retrospective**.

---

## Team Structure

| Role | Responsibilities | Allocation |
|---|---|---|
| **Tech Lead / Full-Stack** | Architecture, code review, DevOps, fills gaps | 100% |
| **Frontend Developer** | Next.js, UI components, integrations | 100% |
| **Backend Developer** | API, database, auth, queue, infra | 100% |
| **AI/ML Engineer** | Python pipeline, model training, accuracy tuning | 100% |

---

## Sprint Calendar

```
Week  1  2  │  3  4  │  5  6  │  7  8  │  9  10 │  11  12
     Sprint 1 │Sprint 2│Sprint 3│Sprint 4│Sprint 5│Sprint 6
     ─────────┼────────┼────────┼────────┼────────┼────────
     Foundation│ Upload │  AI    │  AI +  │ Scout  │ Polish
     + Auth    │ + Video│Pipeline│ Score  │ Features│+ Launch
```

---

## Sprint 1: Foundation & Authentication (Weeks 1–2)

### Goals
- Project setup and CI/CD pipeline
- User registration and authentication
- Basic player profile CRUD
- Development environment fully running

### Tasks

#### Tech Lead
- [ ] Initialize monorepo structure (frontend + backend + ai-pipeline)
- [ ] Set up GitHub repository with branch protection
- [ ] Configure GitHub Actions CI (lint, type-check, test)
- [ ] Set up Docker Compose for local development (PostgreSQL, Redis, MinIO)
- [ ] Configure ESLint, Prettier, Husky pre-commit hooks
- [ ] Set up AWS staging environment (ECS, RDS, S3, ElastiCache)
- [ ] Configure environment variables and secrets management
- [ ] Write architecture decision records (ADRs)

#### Backend Developer
- [ ] Initialize Express.js + TypeScript project
- [ ] Set up Prisma ORM with PostgreSQL schema (User, PlayerProfile, ScoutProfile)
- [ ] Run initial database migration
- [ ] Implement auth endpoints: register, login, refresh, logout
- [ ] Implement JWT middleware (access + refresh tokens)
- [ ] Implement role-based middleware (PLAYER, SCOUT, ADMIN)
- [ ] Implement rate limiting middleware
- [ ] Implement global error handler
- [ ] Add request validation with Zod
- [ ] Write unit tests for auth service
- [ ] Seed database with demo data

#### Frontend Developer
- [ ] Initialize Next.js 14 project with TypeScript
- [ ] Install and configure Tailwind CSS + shadcn/ui
- [ ] Set up design tokens (colors, typography, spacing)
- [ ] Create base layout component with responsive sidebar/nav
- [ ] Build landing page (hero, how-it-works, pricing sections)
- [ ] Build registration page with role selection
- [ ] Build login page
- [ ] Build forgot password page
- [ ] Implement auth context / state (JWT storage, refresh logic)
- [ ] Build protected route wrapper
- [ ] Create loading skeleton components

#### AI Engineer
- [ ] Set up Python project structure
- [ ] Create virtual environment and requirements.txt
- [ ] Download and test YOLOv8s pre-trained model
- [ ] Research and download SoccerNet ball detection dataset
- [ ] Write frame extraction module (FFmpeg + OpenCV)
- [ ] Test frame extraction on sample football videos
- [ ] Set up GPU development environment (local or cloud)
- [ ] Create Dockerfile for AI worker (NVIDIA base image)

### Sprint 1 Deliverables
- ✅ Users can register (player/scout) and log in
- ✅ Landing page is live and responsive
- ✅ CI/CD pipeline runs on every PR
- ✅ Local development environment runs with one command (`docker-compose up`)
- ✅ Frame extraction works on sample videos

### Demo Checklist
- [ ] Register as player → verify email → log in → see empty dashboard
- [ ] Register as scout → log in → see scout dashboard
- [ ] Show CI pipeline running on PR
- [ ] Show frame extraction output from sample video

---

## Sprint 2: Player Profile & Video Upload (Weeks 3–4)

### Goals
- Complete player profile management
- Video upload with S3 storage
- Processing queue setup
- Profile pages built

### Tasks

#### Backend Developer
- [ ] Implement player profile CRUD endpoints
- [ ] Implement profile photo upload to S3
- [ ] Set up S3 bucket with proper policies (private, pre-signed URLs)
- [ ] Implement video upload initialization (pre-signed URL generation)
- [ ] Implement video completion endpoint (status update + queue)
- [ ] Set up BullMQ with Redis for job queuing
- [ ] Implement video listing and detail endpoints
- [ ] Add file hash duplicate detection
- [ ] Add upload quota enforcement (free tier: 1/month)
- [ ] Write Prisma schema migration for Video model
- [ ] Add video metadata validation (duration, format, size)

#### Frontend Developer
- [ ] Build player profile setup wizard (3 steps)
- [ ] Build profile edit page
- [ ] Build profile photo upload with crop/resize
- [ ] Build player dashboard (empty state + data state)
- [ ] Build video upload page with drag-and-drop
- [ ] Implement resumable upload (tus-js-client)
- [ ] Build upload progress bar with percentage
- [ ] Build video list on dashboard with status badges
- [ ] Build processing status polling (check every 10 seconds)
- [ ] Build video detail page (metadata + status)
- [ ] Create profile completion indicator component

#### AI Engineer
- [ ] Fine-tune YOLOv8s on SoccerNet ball detection dataset
- [ ] Evaluate ball detection model (mAP, precision, recall)
- [ ] Implement person detection using pre-trained YOLOv8 (COCO)
- [ ] Implement batch inference for GPU efficiency
- [ ] Test detection on 5+ sample football videos
- [ ] Begin implementing ByteTrack integration
- [ ] Document detection accuracy results

### Sprint 2 Deliverables
- ✅ Players can complete their profile with all fields
- ✅ Players can upload match videos (up to 2GB)
- ✅ Videos are stored in S3 and queued for processing
- ✅ Dashboard shows video list with upload status
- ✅ Ball detection model trained and evaluated
- ✅ Person detection working on football footage

### Demo Checklist
- [ ] Complete profile wizard → see profile page
- [ ] Upload a video → see progress bar → video appears in list as "Queued"
- [ ] Show ball detection results on sample frames

---

## Sprint 3: AI Pipeline — Core (Weeks 5–6)

### Goals
- Complete AI pipeline: detection → tracking → events
- Pipeline processes a full 45-min video end-to-end
- Results stored in database

### Tasks

#### AI Engineer
- [ ] Complete ByteTrack integration for multi-object tracking
- [ ] Implement player identification (jersey color histogram matching)
- [ ] Implement event detection: shot detection
- [ ] Implement event detection: goal detection
- [ ] Implement event detection: sprint detection
- [ ] Implement ball possession calculation
- [ ] Implement metric calculator (distance, speed, possession, etc.)
- [ ] Build pipeline orchestrator (chains all steps together)
- [ ] Add error handling and retry logic to pipeline
- [ ] Process 10 test videos end-to-end, document results
- [ ] Optimize batch processing for GPU throughput
- [ ] Implement Redis job consumer (polls queue, processes jobs)

#### Backend Developer
- [ ] Implement internal API endpoints (AI worker → backend)
- [ ] `/internal/analysis/:videoId/start` — update status to PROCESSING
- [ ] `/internal/analysis/:videoId/complete` — store results
- [ ] `/internal/analysis/:videoId/fail` — handle errors
- [ ] Write Analysis model Prisma migration
- [ ] Implement analysis results GET endpoint
- [ ] Implement player analysis history endpoint
- [ ] Add webhook/callback from worker to backend
- [ ] Set up worker health monitoring
- [ ] Implement retry logic for failed analyses (max 2 retries)

#### Frontend Developer
- [ ] Build analysis results page layout
- [ ] Implement score counter animation (count up from 0)
- [ ] Build key stats tiles (distance, sprints, shots, etc.)
- [ ] Integrate Recharts for radar chart (4 sub-scores)
- [ ] Build processing animation/state on video detail page
- [ ] Build notification toast for "Analysis Complete"
- [ ] Polish upload flow (error states, retry)

#### Tech Lead
- [ ] Deploy AI worker to staging (EC2 g4dn.xlarge spot)
- [ ] Set up worker auto-scaling (start/stop based on queue depth)
- [ ] Configure S3 lifecycle policies (move raw videos to IA after 30 days)
- [ ] Set up CloudWatch monitoring for worker GPU utilization
- [ ] Write runbook for manual worker operations

### Sprint 3 Deliverables
- ✅ AI pipeline processes a full 45-min video in < 30 minutes
- ✅ Detection, tracking, and event detection produce structured output
- ✅ Pipeline results are stored in database
- ✅ Analysis results page displays real data
- ✅ Worker runs on staging GPU instance

### Demo Checklist
- [ ] Upload a real match video → wait for processing → see analysis results
- [ ] Show radar chart with 4 sub-scores
- [ ] Show key stats (distance, shots, goals)
- [ ] Show worker processing in CloudWatch

---

## Sprint 4: Talent Score & Highlights (Weeks 7–8)

### Goals
- Talent Score formula implemented and tuned
- Highlight clip extraction working
- Movement heatmap generation
- Analysis results page is feature-complete

### Tasks

#### AI Engineer
- [ ] Implement Talent Score generator with position + age adjustments
- [ ] Calibrate score benchmarks against public youth football data
- [ ] Implement highlight extraction (FFmpeg clip cutting)
- [ ] Implement movement heatmap generation (OpenCV)
- [ ] Upload highlights and heatmaps to S3
- [ ] Add confidence scores to all events
- [ ] Process 20+ test videos, compile accuracy report
- [ ] Tune detection thresholds based on test results
- [ ] Implement match segmentation (split into quarters for consistency score)

#### Backend Developer
- [ ] Update analysis complete endpoint to store highlights URLs
- [ ] Update analysis complete endpoint to update player's latestTalentScore
- [ ] Implement highlight streaming via CloudFront signed URLs
- [ ] Implement email notification on analysis complete (Resend)
- [ ] Set up email templates (analysis complete, analysis failed)
- [ ] Add analysis endpoint filtering and pagination

#### Frontend Developer
- [ ] Build score breakdown section (radar chart interactive)
- [ ] Build highlight clips player (Video.js with custom controls)
- [ ] Build heatmap viewer (pitch overlay with zoom)
- [ ] Build score trend line chart (historical scores)
- [ ] Add share results feature (generate public URL)
- [ ] Build analysis failed state with retry option
- [ ] Polish dashboard with real data (latest score, match history)
- [ ] Add micro-animations (score counter, card loading, hover effects)

#### Tech Lead
- [ ] Set up CloudFront distribution for video/image CDN
- [ ] Configure signed URLs for highlight playback
- [ ] Performance testing: upload + process 10 videos concurrently
- [ ] Database optimization (add indexes based on query patterns)

### Sprint 4 Deliverables
- ✅ Talent Score generated with position/age adjustments
- ✅ Highlight clips viewable on analysis page
- ✅ Movement heatmap displays correctly
- ✅ Email notifications sent on analysis completion
- ✅ Complete analysis results page with all sections

### Demo Checklist
- [ ] Full flow: upload → analyze → see score + highlights + heatmap
- [ ] Show score breakdown radar chart
- [ ] Play highlight clips inline
- [ ] Receive email notification when analysis completes
- [ ] Show score trend across multiple analyses

---

## Sprint 5: Scout Features (Weeks 9–10)

### Goals
- Scout search and discovery fully functional
- Shortlist management working
- Notification system operational
- Public player profiles viewable by scouts

### Tasks

#### Backend Developer
- [ ] Implement scout discovery endpoint with all filters
- [ ] Optimize search queries with proper indexing
- [ ] Implement shortlist CRUD endpoints
- [ ] Implement shortlist player add/remove
- [ ] Implement shortlist CSV export
- [ ] Implement saved search CRUD endpoints
- [ ] Implement profile view tracking and notification
- [ ] Implement notification system (CRUD + unread count)
- [ ] Implement weekly digest email job (Cron via BullMQ)
- [ ] Add scout registration validation
- [ ] Write tests for scout search with various filter combinations

#### Frontend Developer
- [ ] Build scout discover page with filters panel
- [ ] Build position filter chips (multi-select)
- [ ] Build range sliders (age, score)
- [ ] Build location input with suggestions
- [ ] Build search results grid with player cards
- [ ] Build pagination component
- [ ] Build sort dropdown
- [ ] Build player public profile page (scout view)
- [ ] Build shortlist management page
- [ ] Build "Add to Shortlist" dropdown on player cards
- [ ] Build notification bell icon with badge
- [ ] Build notification dropdown/page
- [ ] Build saved search management

#### AI Engineer
- [ ] Continue accuracy improvements based on test results
- [ ] Add pass detection (basic: possession transfer between tracked players)
- [ ] Improve player re-identification after occlusion
- [ ] Create automated test suite for pipeline (5 reference videos)
- [ ] Document model performance report v1

#### Tech Lead
- [ ] Load testing: simulate 50 concurrent API requests
- [ ] Security audit: review auth flows, API access controls
- [ ] Set up Sentry for frontend + backend error tracking
- [ ] Configure rate limiting for scout search endpoints
- [ ] Review and optimize database queries (EXPLAIN ANALYZE)

### Sprint 5 Deliverables
- ✅ Scouts can search players with filters
- ✅ Scouts can view player profiles with analysis data
- ✅ Shortlist management fully functional
- ✅ Notifications working (in-app + email)
- ✅ Profile view tracking active

### Demo Checklist
- [ ] Scout logs in → searches for U15 strikers in Paris → views results
- [ ] Scout clicks player → sees full profile with scores + highlights
- [ ] Scout adds player to shortlist → player gets notification
- [ ] Scout saves a search → receives weekly digest email
- [ ] Show notification bell with unread count

---

## Sprint 6: Polish, Admin & Launch Prep (Weeks 11–12)

### Goals
- Admin dashboard operational
- All edge cases handled
- Performance optimized
- Production deployment
- Beta launch ready

### Tasks

#### Backend Developer
- [ ] Implement admin stats endpoint
- [ ] Implement admin user management (list, suspend)
- [ ] Implement admin video re-queue endpoint
- [ ] Implement admin system logs endpoint
- [ ] Add API request logging middleware
- [ ] Implement GDPR data export endpoint
- [ ] Implement account deletion endpoint (soft delete)
- [ ] Final security review (input sanitization, SQL injection, XSS)
- [ ] Add CORS configuration for production domain
- [ ] Set up production environment variables

#### Frontend Developer
- [ ] Build admin dashboard page
- [ ] Add error boundary components
- [ ] Add 404 and 500 error pages
- [ ] Add loading states for ALL data fetches
- [ ] Add empty states for ALL list views
- [ ] Responsive testing across all breakpoints (mobile, tablet, desktop)
- [ ] Browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Accessibility improvements (ARIA labels, keyboard navigation)
- [ ] SEO: meta tags, og:image, structured data
- [ ] Polish all animations and transitions
- [ ] Add onboarding tooltips for first-time users

#### AI Engineer
- [ ] Run final accuracy tests on 30+ videos
- [ ] Fix any accuracy issues found in testing
- [ ] Optimize pipeline performance (target: < 20 min for 45-min video)
- [ ] Document all model versions and training data
- [ ] Create model versioning system
- [ ] Write pipeline monitoring alerts (failure rate, processing time)
- [ ] Create fallback behavior for low-confidence results

#### Tech Lead
- [ ] Set up production infrastructure (ECS, RDS, ElastiCache, S3)
- [ ] Configure production CDN (CloudFront)
- [ ] Set up production DNS and SSL
- [ ] Deploy to production
- [ ] Configure automated database backups
- [ ] Set up uptime monitoring (e.g., Better Uptime)
- [ ] Write deployment runbook
- [ ] Configure auto-scaling for API instances
- [ ] Performance benchmarking (target: p95 API response < 200ms)
- [ ] Create incident response playbook
- [ ] Prepare beta launch checklist
- [ ] Write API documentation (Swagger/OpenAPI)

### Sprint 6 Deliverables
- ✅ Admin dashboard functional
- ✅ All edge cases handled
- ✅ Production deployed and stable
- ✅ API documentation published
- ✅ Beta launch checklist complete

### Demo Checklist
- [ ] Complete end-to-end flow on production
- [ ] Admin views system stats and manages users
- [ ] Mobile experience demo
- [ ] Performance metrics review
- [ ] AI accuracy report presented

---

## Post-Sprint: Beta Launch (Week 13)

### Launch Checklist

- [ ] **Technical**
  - [ ] Production smoke tests pass (all critical flows)
  - [ ] SSL certificates valid
  - [ ] Database backups verified
  - [ ] Monitoring dashboards showing green
  - [ ] Error tracking configured (Sentry)
  - [ ] Rate limiting active
  - [ ] API keys rotated from staging values
  - [ ] CORS configured for production domain only

- [ ] **Legal / Compliance**
  - [ ] Privacy Policy published
  - [ ] Terms of Service published
  - [ ] Cookie consent banner active
  - [ ] GDPR data processing records
  - [ ] Parental consent flow tested

- [ ] **Content**
  - [ ] Landing page final copy reviewed
  - [ ] Email templates tested (analysis complete, welcome, reset, digest)
  - [ ] FAQ page published
  - [ ] Video recording guidelines published

- [ ] **Go-to-Market**
  - [ ] Beta users identified (5–10 clubs, 20 scouts)
  - [ ] Onboarding emails drafted
  - [ ] Social media accounts created (Instagram, X, LinkedIn)
  - [ ] Launch announcement post prepared
  - [ ] Feedback form / survey ready

---

## Risk Register (Development)

| Risk | Probability | Impact | Mitigation | Owner |
|---|---|---|---|---|
| AI accuracy too low at Sprint 3 | High | High | Lower expectations — ship with honest "Beta" label, focus on highlights over scores | AI Engineer |
| Video upload failures at scale | Medium | High | Resumable uploads, client-side retry, extensive error handling | Backend |
| GPU costs higher than projected | Medium | Medium | Use spot instances, queue batching, set daily processing limits | Tech Lead |
| Team member unavailable for 1+ week | Low | High | Cross-train on critical paths, doc everything, pair programming | Tech Lead |
| Sprint scope creep | High | Medium | Strict scope control, "not-MVP" backlog, say no often | Tech Lead |
| Third-party API outages (S3, Resend) | Low | Medium | Retry logic, fallback queues, status page monitoring | Backend |

---

## Velocity Tracking

| Sprint | Planned Points | Completed | Velocity | Notes |
|---|---|---|---|---|
| Sprint 1 | 34 | — | — | Baseline sprint |
| Sprint 2 | 38 | — | — | |
| Sprint 3 | 42 | — | — | Highest complexity (AI) |
| Sprint 4 | 36 | — | — | |
| Sprint 5 | 40 | — | — | |
| Sprint 6 | 35 | — | — | Polish, lower new features |

**Story Point Scale**: Fibonacci (1, 2, 3, 5, 8, 13)

---

## Key Milestones

| Week | Milestone |
|---|---|
| Week 2 | ✅ Users can register and log in |
| Week 4 | ✅ Players can upload videos to S3 |
| Week 6 | ✅ AI pipeline processes a video end-to-end |
| Week 8 | ✅ Complete analysis results with score + highlights |
| Week 10 | ✅ Scouts can search and discover players |
| Week 12 | ✅ Production deployed, beta-ready |
| Week 13 | 🚀 Beta launch with 50 users |
