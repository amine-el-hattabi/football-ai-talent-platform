# 13 — Scalability & Phase 2 Roadmap

## Overview

This document covers how ScoutLens evolves beyond the MVP, including technical scaling, feature expansion, and market growth strategies for months 4–12.

---

## 1. Technical Scalability

### Current MVP Architecture Limitations

| Limitation | Impact Threshold | When It Hits |
|---|---|---|
| Single API server | ~500 concurrent users | Month 4–5 |
| Single AI worker | ~50 videos/day | Month 4 |
| PostgreSQL single instance | ~100K rows, complex queries slow | Month 6–8 |
| Redis single instance | ~10K concurrent connections | Month 8+ |
| S3 single region | Latency for non-EU users | Month 6 |
| No CDN for video streaming | Buffering for distant users | Month 3 |

### Scaling Milestones

```
Month 3–4: Vertical Scaling (Bigger boxes)
  ├── Upgrade RDS to db.t3.medium (2 vCPU, 4GB RAM)
  ├── Upgrade ElastiCache to t3.small
  ├── Add 2nd AI worker (total: 2 GPU instances)
  └── Enable CloudFront for all video/image delivery

Month 6–8: Horizontal Scaling (More boxes)
  ├── ECS auto-scaling (2–4 API tasks based on CPU)
  ├── RDS read replica for search queries
  ├── 3–4 AI workers with queue-based auto-scaling
  ├── Elasticsearch for player search
  └── S3 multi-region replication (EU + US)

Month 10–12: Architecture Evolution
  ├── Consider microservice split (auth, video, analysis, search)
  ├── Event-driven architecture (SNS/SQS for inter-service)
  ├── Video transcoding pipeline (MediaConvert)
  ├── ML model serving (SageMaker or Triton)
  └── Multi-region deployment
```

### Database Scaling Strategy

#### Phase 1: Optimization (Month 3–4)

```sql
-- Add composite indexes for common scout queries
CREATE INDEX idx_player_discovery ON "PlayerProfile" (
  "primaryPosition",
  "latestTalentScore" DESC,
  "dateOfBirth",
  "city"
);

-- Partial index for active analyses only
CREATE INDEX idx_active_analyses ON "Analysis" ("playerId", "talentScore" DESC)
WHERE "status" = 'COMPLETED';

-- Materialized view for scout search (refresh every 5 min)
CREATE MATERIALIZED VIEW player_search_view AS
SELECT
  p.id,
  p."fullName",
  p."primaryPosition",
  p."latestTalentScore",
  p.city,
  p.nationality,
  p."dateOfBirth",
  p."preferredFoot",
  p.height,
  p.weight,
  p."photoUrl",
  p."currentClub",
  a."talentScore" as latest_score,
  a."completedAt" as last_analyzed,
  EXTRACT(YEAR FROM AGE(p."dateOfBirth")) as age
FROM "PlayerProfile" p
LEFT JOIN "Analysis" a ON a."playerId" = p.id
  AND a.status = 'COMPLETED'
  AND a."completedAt" = (
    SELECT MAX("completedAt") FROM "Analysis" 
    WHERE "playerId" = p.id AND status = 'COMPLETED'
  )
WHERE p."latestTalentScore" > 0;

CREATE UNIQUE INDEX ON player_search_view (id);
```

#### Phase 2: Read Replica (Month 6)

```
┌────────────┐     Writes     ┌───────────────┐
│  API Server │──────────────→│  RDS Primary  │
│  (Express)  │               │  (PostgreSQL)  │
└──────┬──────┘               └───────┬────────┘
       │                              │ Replication
       │ Reads (search,              ▼
       │  profile views)   ┌───────────────┐
       └──────────────────→│  RDS Read     │
                           │  Replica      │
                           └───────────────┘
```

Route all `GET /scouts/discover` and `GET /players/:id` queries to read replica.

#### Phase 3: Elasticsearch (Month 8)

```
Player data synced to Elasticsearch:
- Full-text search on names, clubs, cities
- Faceted filtering (position, age range, score range)
- Geo-spatial queries (find players within X km)
- Fuzzy matching for typos
- Score-based ranking
- Response time: < 50ms for complex queries
```

### AI Pipeline Scaling

#### Auto-Scaling Workers

```python
# Worker auto-scaling based on queue depth
# Implemented via AWS Auto Scaling Group or simple cron job

def check_and_scale():
    queue_length = redis.llen('video_analysis_queue')
    active_workers = get_active_worker_count()
    
    if queue_length > 20 and active_workers < MAX_WORKERS:
        scale_up(min(queue_length // 10, MAX_WORKERS - active_workers))
    
    elif queue_length == 0 and active_workers > MIN_WORKERS:
        # Keep minimum 1 worker, scale down others after 10 min idle
        scale_down(active_workers - MIN_WORKERS)

# Run every 5 minutes
schedule.every(5).minutes.do(check_and_scale)
```

#### Processing Optimization

| Optimization | Impact | Effort | When |
|---|---|---|---|
| TensorRT model conversion | 2–3x faster inference | Medium | Month 4 |
| Higher batch sizes (16→32) | 30% faster throughput | Low | Month 3 |
| Frame skipping for static scenes | 20% fewer frames to process | Medium | Month 5 |
| Parallel FFmpeg extraction + detection | 15% faster pipeline | Medium | Month 4 |
| GPU instance upgrade (T4 → A10G) | 60% faster inference | Low (cost increase) | Month 6 |
| Model distillation (smaller, faster) | 40% speed gain | High | Month 8 |

---

## 2. Feature Roadmap (Phase 2: Months 4–8)

### 2.1 Mobile PWA / Native App

**Priority**: High — 70%+ of youth players use mobile

```
Phase 2a (Month 4): PWA
  - Service worker for offline access
  - Push notifications (Web Push API)
  - Add to home screen prompt
  - Camera integration for direct recording

Phase 2b (Month 7): React Native App
  - iOS + Android from single codebase
  - Native camera with recording guidelines overlay
  - Background video upload
  - Push notifications (APNS / FCM)
  - Biometric authentication
```

### 2.2 In-App Messaging

**Priority**: Medium — Scouts need to contact players

```
Implementation:
  - Scout sends message → routed to guardian email (for minors)
  - In-app chat thread (simple, not real-time for MVP)
  - Message requires Scout Pro subscription
  - Player/guardian can reply via app or email
  - Message templates for common scout outreach

Tech Stack:
  - PostgreSQL for message storage
  - Server-Sent Events (SSE) for real-time (not WebSockets to avoid complexity)
  - Phase 3: Consider Stream.io or Sendbird for full chat
```

### 2.3 Advanced AI Features

| Feature | Description | Models/Approach | Phase |
|---|---|---|---|
| **Pose Estimation** | Body position analysis for technique | MediaPipe BlazePose | 2a (Month 5) |
| **Pass Detection** | Detect and count successful passes | Rule-based on ball trajectory + possession | 2a (Month 4) |
| **Duel Detection** | Detect 1v1 situations | Proximity + movement patterns | 2b (Month 6) |
| **Formation Detection** | Team shape recognition | Clustering of player positions | 2b (Month 7) |
| **Goalkeeper Analysis** | Shot stopping, positioning | Custom rule set for GK zone | 2a (Month 5) |
| **Fatigue Analysis** | Performance degradation over time | Speed trend across match halves | 2a (Month 4) |
| **Comparison Engine** | Compare two players side-by-side | Database queries + radar overlay | 2a (Month 5) |

### 2.4 Academy Features

```
Academy Dashboard:
  ├── Team Management
  │   ├── Add/remove players to academy roster
  │   ├── Assign age groups and squads
  │   └── Coach role with limited admin access
  │
  ├── Bulk Video Upload
  │   ├── Upload match for entire team
  │   ├── Assign jersey numbers to players
  │   └── Batch analysis processing
  │
  ├── Squad Analytics
  │   ├── Team average scores + trends
  │   ├── Position-specific comparisons
  │   ├── Improvement tracking over time
  │   └── Age-group benchmarking
  │
  ├── Parent Portal
  │   ├── Parents can view their child's data
  │   ├── Consent management
  │   └── Notification preferences
  │
  └── Reports
      ├── Weekly/monthly team performance reports
      ├── Individual player development PDFs
      └── Exportable summaries for sponsors/board
```

### 2.5 Social & Community Features

| Feature | Description | Priority |
|---|---|---|
| Player comparison | Side-by-side score comparison | High |
| Leaderboards | Top players by position, age, region | Medium |
| Achievement badges | "10 videos analyzed", "Score 80+", etc. | Medium |
| Team profiles | Public team pages with squad overview | Low |
| Community feed | Player highlights shared publicly | Low (Phase 3) |

### 2.6 Payment Integration

```
Month 4: Stripe Integration
  ├── Stripe Checkout for subscriptions
  ├── Webhooks for payment events
  ├── Customer portal for billing management
  ├── Invoice generation
  ├── Proration for plan changes
  └── Coupon/promotional codes

Month 6: Advanced Billing
  ├── Annual plans with discount
  ├── Academy bulk pricing
  ├── Free trial periods (7 days)
  └── Usage-based billing for enterprise
```

---

## 3. AI Model Improvement Pipeline

### Feedback Loop Architecture

```
                    ┌───────────────────┐
                    │   User Feedback   │
                    │                   │
                    │ "This wasn't a    │
                    │  goal" button     │
                    │                   │
                    │ Coach corrections │
                    │                   │
                    │ Manual annotations│
                    └────────┬──────────┘
                             │
                    ┌────────▼──────────┐
                    │   Feedback DB     │
                    │                   │
                    │ Stored corrections│
                    │ for each event    │
                    └────────┬──────────┘
                             │ Weekly batch
                    ┌────────▼──────────┐
                    │ Training Pipeline │
                    │                   │
                    │ Fine-tune models  │
                    │ on corrected data │
                    │                   │
                    │ A/B test new vs   │
                    │ old model         │
                    └────────┬──────────┘
                             │ If improved
                    ┌────────▼──────────┐
                    │ Model Deployment  │
                    │                   │
                    │ Canary rollout:   │
                    │ 10% → 50% → 100% │
                    └───────────────────┘
```

### Model Versioning

```
models/
├── v1.0.0/                    # MVP launch
│   ├── person_detector.pt     # YOLOv8s COCO
│   ├── ball_detector.pt       # YOLOv8s fine-tuned
│   └── metadata.json          # Training params, metrics
├── v1.1.0/                    # First improvement
│   ├── ball_detector.pt       # Retrained with user feedback
│   ├── changelog.md
│   └── metadata.json
└── v2.0.0/                    # Major upgrade
    ├── unified_detector.pt    # Single model for all classes
    ├── pose_estimator.pt      # MediaPipe integration
    └── metadata.json
```

### Accuracy Improvement Targets

| Metric | MVP (v1.0) | v1.1 (Month 4) | v2.0 (Month 8) | Target (Month 12) |
|---|---|---|---|---|
| Ball detection precision | 65% | 75% | 82% | 88% |
| Player tracking consistency | 70% | 78% | 85% | 90% |
| Shot detection recall | 60% | 70% | 80% | 85% |
| Goal detection recall | 70% | 80% | 88% | 92% |
| Distance accuracy (vs GPS) | ±30% | ±25% | ±18% | ±15% |
| Processing time (45 min video) | 18 min | 14 min | 10 min | 6 min |

---

## 4. Infrastructure Evolution

### Month 4–6: Multi-Environment

```
┌──────────────────────────────────────────┐
│ DEVELOPMENT                               │
│ Docker Compose (local)                    │
│ Feature branch deployments                │
└──────────────────────────────────────────┘
        │ PR merge to develop
        ▼
┌──────────────────────────────────────────┐
│ STAGING                                   │
│ AWS ECS (us-east-1)                       │
│ Full production mirror                    │
│ Test data (anonymized)                    │
│ AI worker on spot instance                │
└──────────────────────────────────────────┘
        │ Release tagged
        ▼
┌──────────────────────────────────────────┐
│ PRODUCTION                                │
│ AWS ECS (eu-west-1)                       │
│ Multi-AZ RDS                              │
│ CloudFront global CDN                     │
│ 2–4 AI workers (auto-scaling)            │
│ Monitoring + alerting                     │
└──────────────────────────────────────────┘
```

### Month 8–12: Microservices Consideration

```
Modular Monolith → Service Extraction

When to extract a microservice:
1. A module has distinctly different scaling needs
2. A module is developed by a different team
3. A module has different deployment cadence
4. A module requires a different technology

Candidates for extraction:
┌─────────────────┐
│ auth-service    │ → When: Team grows to 5+ engineers
│ video-service   │ → When: Video processing has distinct ops team
│ analysis-service│ → When: AI pipeline scales independently
│ search-service  │ → When: Elasticsearch requires dedicated ops
│ notification-svc│ → When: Multi-channel (push, SMS, email)
└─────────────────┘

Until then: keep as modular monolith with clear boundaries.
```

### Month 10+: Global Expansion Infrastructure

```
Multi-Region Architecture:

┌─────────────────┐     ┌─────────────────┐
│ EU-WEST-1       │     │ US-EAST-1       │
│ (Ireland)       │     │ (Virginia)      │
│                 │     │                 │
│ ┌─────────────┐ │     │ ┌─────────────┐ │
│ │ API Cluster │ │     │ │ API Cluster │ │
│ │ (ECS)       │ │     │ │ (ECS)       │ │
│ └─────────────┘ │     │ └─────────────┘ │
│                 │     │                 │
│ ┌─────────────┐ │     │ ┌─────────────┐ │
│ │ RDS Primary │◄├─────├─┤ RDS Read    │ │
│ │             │ │     │ │ Replica     │ │
│ └─────────────┘ │     │ └─────────────┘ │
│                 │     │                 │
│ ┌─────────────┐ │     │ ┌─────────────┐ │
│ │ S3 Bucket   │◄├─CRR─├─┤ S3 Bucket   │ │
│ └─────────────┘ │     │ └─────────────┘ │
│                 │     │                 │
│ ┌─────────────┐ │     │ ┌─────────────┐ │
│ │ AI Workers  │ │     │ │ AI Workers  │ │
│ └─────────────┘ │     │ └─────────────┘ │
└─────────────────┘     └─────────────────┘
        │                       │
        └───────┬───────────────┘
                │
        ┌───────▼───────┐
        │  CloudFront   │
        │  (Global CDN) │
        └───┬───────┬───┘
            │       │
        ┌───▼───┐ ┌─▼─────┐
        │ EU    │ │ US    │
        │ Users │ │ Users │
        └───────┘ └───────┘
```

---

## 5. Market Expansion Strategy

### Geographic Expansion

| Phase | Markets | Timeline | Strategy |
|---|---|---|---|
| Launch | France | Month 1 | Local youth clubs, French-language content |
| Phase 2a | UK | Month 5 | English-language expansion, FA grassroots partnerships |
| Phase 2b | Spain, Germany | Month 8 | Localized content, local partnerships |
| Phase 3 | US, Brazil, Nigeria | Month 12+ | Major markets, high growth potential |

### Sport Expansion (Phase 3+)

| Sport | Feasibility | Market Size | Adaptation Effort |
|---|---|---|---|
| **Basketball** | High | Large (US focus) | New models, different metrics |
| **Rugby** | Medium | Medium (UK, AU, NZ) | Similar to football, new events |
| **Field Hockey** | Medium | Medium (India, Netherlands) | Minor model adjustments |
| **American Football** | Low (complex) | Large (US) | Very different analysis needs |
| **Soccer (indoor/futsal)** | High | Medium | Camera angle adjustments |

---

## 6. Team Scaling Plan

### Current (MVP): 4 people

```
CTO/Tech Lead ──── Frontend Dev
                │
                ├── Backend Dev
                │
                └── AI/ML Engineer
```

### Month 6: 6–7 people

```
CTO/Tech Lead ──── Frontend Dev #1
                │   Frontend Dev #2 (mobile focus)
                │
                ├── Backend Dev #1
                │   Backend Dev #2 (infrastructure)
                │
                ├── AI/ML Engineer
                │
                └── Product Designer (UI/UX)
```

### Month 12: 10–12 people

```
CTO ──────────── Engineering Lead
                 ├── Frontend Team (2–3 devs)
                 ├── Backend Team (2–3 devs)
                 ├── AI Team (2 engineers)
                 └── DevOps/SRE Engineer
                 
                 Product Manager
                 Product Designer
                 Growth/Marketing hire
```

---

## 7. Phase 2 Feature Priority Matrix

```
                    HIGH IMPACT
                        │
    ┌───────────────────┼───────────────────┐
    │                   │                   │
    │  Payment system   │  Mobile PWA       │
    │  Academy plans    │  Pass detection   │
    │  Scout messaging  │  Pose estimation  │
    │                   │                   │
LOW ├───────────────────┼───────────────────┤ HIGH
EFFORT│                 │                   │ EFFORT
    │  Comparison tool  │  Formation detect │
    │  Leaderboards     │  Real-time stream │
    │  CSV export       │  Multi-camera     │
    │  Achievement badges│  Native app      │
    │                   │                   │
    └───────────────────┼───────────────────┘
                        │
                    LOW IMPACT
```

### Prioritized Phase 2 Backlog

| # | Feature | Impact | Effort | Sprint | Dependencies |
|---|---|---|---|---|---|
| 1 | Stripe payment integration | Critical | Medium | S7 | None |
| 2 | Mobile PWA (offline + push) | High | Medium | S7–S8 | None |
| 3 | In-app messaging | High | Medium | S8 | Payment |
| 4 | Pass detection (AI) | Medium | Low | S7 | None |
| 5 | Fatigue analysis (AI) | Medium | Low | S7 | None |
| 6 | Player comparison tool | Medium | Low | S8 | None |
| 7 | Academy bulk upload | High | Medium | S8–S9 | Payment |
| 8 | Pose estimation integration | Medium | High | S9–S10 | None |
| 9 | Squad analytics dashboard | High | Medium | S9–S10 | Academy |
| 10 | Goalkeeper-specific analysis | Medium | Medium | S10 | Pose estimation |
| 11 | Elasticsearch migration | Medium | High | S10–S11 | None |
| 12 | Achievement/badge system | Low | Low | S11 | None |
| 13 | Multi-language (FR/EN/ES) | Medium | Medium | S11–S12 | None |
| 14 | React Native mobile app | High | High | S12+ | PWA validated |

---

## 8. Success Metrics (Phase 2 Exit Criteria)

| Metric | Target | Timeline |
|---|---|---|
| **MAU** (Monthly Active Users) | 10,000 | Month 8 |
| **MRR** | $15,000 | Month 8 |
| **MRR Growth** | > 15% MoM | Month 4–8 consistent |
| **Paid Conversion** | > 7% | Month 8 |
| **Monthly Churn** | < 6% | Month 8 |
| **AI Accuracy** (composite) | > 75% | Month 8 |
| **Videos Processed** | 5,000+ total | Month 8 |
| **Academy Customers** | 10+ | Month 8 |
| **NPS** | > 40 | Month 8 |
| **Mobile Usage** | > 50% of traffic | Month 8 |

These metrics position ScoutLens for a strong **Seed round** at $500K–$1M.
