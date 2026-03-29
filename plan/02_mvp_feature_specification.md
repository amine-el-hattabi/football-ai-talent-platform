# 02 — MVP Feature Specification

## Scope Definition

The MVP is **ruthlessly scoped** to prove one hypothesis:

> *"Youth football players will upload match videos, and scouts will use AI-generated performance data to discover talent they would otherwise miss."*

Everything below is in-scope. **Everything not listed is out of scope for MVP.**

---

## Feature Matrix

| # | Feature | User | Priority | Complexity | Sprint |
|---|---|---|---|---|---|
| F1 | User Registration & Auth | All | 🔴 P0 | Low | 1 |
| F2 | Player Profile Creation | Player | 🔴 P0 | Low | 1–2 |
| F3 | Video Upload | Player | 🔴 P0 | Medium | 2–3 |
| F4 | AI Video Analysis Pipeline | System | 🔴 P0 | High | 3–7 |
| F5 | Talent Score Generation | System | 🔴 P0 | Medium | 6–7 |
| F6 | Player Performance Dashboard | Player | 🔴 P0 | Medium | 7–8 |
| F7 | Scout Search & Discovery | Scout | 🔴 P0 | Medium | 8–9 |
| F8 | Basic Notification System | All | 🟡 P1 | Low | 9–10 |
| F9 | Scout Shortlist / Favorites | Scout | 🟡 P1 | Low | 9 |
| F10 | Admin Dashboard | Admin | 🟡 P1 | Medium | 10–11 |

---

## F1: User Registration & Authentication

### Description
Multi-role authentication system supporting three user types: Player (with parental consent for minors), Scout, and Admin.

### User Stories
- As a **player/parent**, I can register with email + password and specify my role
- As a **scout**, I can register and provide affiliation details
- As a **user**, I can log in, log out, and reset my password
- As a **minor's parent**, I must provide consent before the account is activated

### Acceptance Criteria
- [x] Email + password registration with email verification
- [x] Role selection during registration: `player`, `scout`
- [x] JWT-based authentication with refresh tokens
- [x] Password reset via email
- [x] Parental consent checkbox + guardian email for users under 16
- [x] Rate limiting on auth endpoints (5 attempts / 15 min)

### Technical Notes
- Use **Firebase Auth** or **Supabase Auth** for speed
- Store role in user metadata / custom claims
- Guardian consent flow: checkbox + stored guardian email (full e-signature in Phase 2)

---

## F2: Player Profile Creation

### Description
Structured player profile with football-specific metadata, visible to scouts.

### User Stories
- As a **player**, I can create my profile with personal and football details
- As a **player**, I can upload a profile photo
- As a **player**, I can edit my profile at any time
- As a **scout**, I can view a player's profile

### Data Fields

| Field | Type | Required | Visible to Scouts |
|---|---|---|---|
| Full Name | String | Yes | Yes |
| Date of Birth | Date | Yes | Age only |
| Nationality | String | Yes | Yes |
| City / Region | String | Yes | Yes |
| Height (cm) | Integer | No | Yes |
| Weight (kg) | Integer | No | Yes |
| Preferred Foot | Enum (Left/Right/Both) | Yes | Yes |
| Primary Position | Enum | Yes | Yes |
| Secondary Position | Enum | No | Yes |
| Current Club / Academy | String | No | Yes |
| Years of Experience | Integer | No | Yes |
| Profile Photo | Image URL | No | Yes |
| Bio / Description | Text (500 chars max) | No | Yes |

### Position Enum Values
`GK`, `CB`, `LB`, `RB`, `CDM`, `CM`, `CAM`, `LW`, `RW`, `ST`, `CF`

### Acceptance Criteria
- [x] Profile form with all fields above
- [x] Profile photo upload (max 5MB, JPEG/PNG)
- [x] Profile completion indicator (0–100%)
- [x] Public player profile page with shareable URL
- [x] Profile edit capability

---

## F3: Video Upload

### Description
Players upload match footage for AI analysis. System validates, stores, and queues the video for processing.

### User Stories
- As a **player**, I can upload a match video from my device
- As a **player**, I can add metadata to my video (match date, opponent, competition)
- As a **player**, I can see the upload progress and processing status
- As a **player**, I can view my uploaded videos and their analysis status

### Upload Constraints

| Parameter | Limit |
|---|---|
| Max file size | 2 GB |
| Accepted formats | MP4, MOV, AVI, MKV |
| Min duration | 5 minutes |
| Max duration | 120 minutes |
| Min resolution | 720p (1280×720) |
| Max uploads (Free tier) | 1 / month |
| Max uploads (Pro tier) | 10 / month |

### Video Metadata Fields

| Field | Type | Required |
|---|---|---|
| Match Date | Date | Yes |
| Opponent Team | String | No |
| Competition / League | String | No |
| Player's Jersey Number | Integer | Yes |
| Half (1st / 2nd / Full) | Enum | Yes |

### Processing States

```
UPLOADING → UPLOADED → QUEUED → PROCESSING → ANALYZED → FAILED
```

### Acceptance Criteria
- [x] Drag-and-drop or file picker upload interface
- [x] Client-side validation (format, size, duration)
- [x] Resumable uploads (tus protocol or chunked upload)
- [x] Upload progress bar with percentage
- [x] Video metadata form
- [x] Processing status visible on player dashboard
- [x] Email notification when analysis is complete
- [x] Failed analysis shows error reason and allows re-upload

### Technical Notes
- Upload directly to **AWS S3** (or equivalent) via pre-signed URLs
- Store metadata in database, file in object storage
- Transcode to standard format (H.264/MP4) before AI processing
- Use a message queue (SQS/Redis) to manage analysis jobs

---

## F4: AI Video Analysis Pipeline

### Description
Automated pipeline that processes uploaded match videos to extract player performance data using computer vision.

### Analysis Capabilities (MVP)

| Metric | Method | Confidence Target |
|---|---|---|
| **Player Detection** | YOLOv8 person detection | 85%+ |
| **Ball Detection** | YOLOv8 custom-trained on football | 75%+ |
| **Player Tracking** | ByteTrack / DeepSORT across frames | 70%+ |
| **Shot Detection** | Ball velocity change + trajectory toward goal area | 60%+ |
| **Goal Detection** | Ball crossing goal line region | 65%+ |
| **Ball Possession Estimate** | Proximity of tracked player to ball | 60%+ |
| **Movement Heatmap** | Player position accumulation over time | 80%+ |
| **Sprint Detection** | Pixel displacement rate of tracked player | 55%+ |
| **Key Moment Highlights** | High-activity frames (shots, goals, fast runs) | 60%+ |

### Pipeline Steps

```
1. Video Ingestion       → Download from S3, validate
2. Frame Extraction      → Extract at 5 FPS (configurable)
3. Object Detection      → YOLOv8 → detect persons, ball
4. Player Identification → Jersey color/number matching (basic)
5. Object Tracking       → ByteTrack for temporal consistency
6. Event Detection       → Rule-based logic on tracked objects
7. Metric Calculation    → Aggregate stats per player
8. Report Generation     → Structure results as JSON
9. Highlight Extraction  → Extract 5–10 key moment clips
10. Cleanup              → Delete temp frames, update status
```

### Output Schema (per video analysis)

```json
{
  "video_id": "uuid",
  "player_id": "uuid",
  "analysis_version": "1.0.0",
  "processed_at": "2026-04-15T10:30:00Z",
  "duration_analyzed_seconds": 2700,
  "frames_processed": 13500,
  "metrics": {
    "total_distance_estimate": 4200,
    "sprint_count": 12,
    "ball_possession_pct": 8.5,
    "shots_detected": 3,
    "goals_detected": 1,
    "passes_attempted": 22,
    "successful_passes": 15,
    "movement_heatmap_url": "s3://...",
    "top_speed_estimate_kmh": 28.5
  },
  "highlights": [
    {
      "type": "goal",
      "timestamp_start": 1245,
      "timestamp_end": 1260,
      "clip_url": "s3://...",
      "confidence": 0.82
    }
  ],
  "talent_score": { ... }
}
```

### Acceptance Criteria
- [x] Pipeline processes a 45-min video in < 30 minutes on a GPU instance
- [x] Detects ball in > 50% of frames where ball is visible
- [x] Tracks the specified player (by jersey number) across > 60% of their visible frames
- [x] Generates at least 3 quantifiable metrics per video
- [x] Extracts 3–10 highlight clips per video
- [x] Handles failure gracefully (retry logic, error states)
- [x] Results stored in database and accessible via API

---

## F5: Talent Score Generation

### Description
A composite score (0–100) generated from AI analysis metrics, providing a simple, comparable rating for each player's performance.

### Score Components

| Component | Weight | Source Metrics | Score Range |
|---|---|---|---|
| **Activity** | 25% | Distance covered, sprint count, movement area | 0–100 |
| **Ball Involvement** | 30% | Possession %, touches, passes | 0–100 |
| **Offensive Contribution** | 25% | Shots, goals, assists detected | 0–100 |
| **Consistency** | 20% | Variance of metrics across match segments | 0–100 |

### Formula

```
TalentScore = (Activity × 0.25) + (BallInvolvement × 0.30) +
              (OffensiveContribution × 0.25) + (Consistency × 0.20)
```

Each sub-score is normalized against **age-group benchmarks** (initially hardcoded from public youth football statistics, later refined from our own data).

### Position Adjustments
- **Goalkeepers**: Replace Offensive Contribution with "Shot Stopping" (goals conceded inverse)
- **Defenders**: Increase Consistency weight to 30%, reduce Offensive Contribution to 15%
- **Forwards**: Increase Offensive Contribution to 35%, reduce Consistency to 10%

### Score Display
- **0–30**: Developing
- **31–50**: Competitive
- **51–70**: Advanced
- **71–85**: Elite Potential
- **86–100**: Exceptional

### Acceptance Criteria
- [x] Score generated automatically after AI analysis completes
- [x] Score breakdown visible on player dashboard (spider/radar chart)
- [x] Score is position-adjusted
- [x] Score is age-group-adjusted
- [x] Historical scores visible (trend over time when multiple videos exist)

---

## F6: Player Performance Dashboard

### Description
Personal dashboard where players view their analysis results, scores, and profile.

### Dashboard Sections

1. **Profile Summary Card** — Photo, name, position, club, age
2. **Latest Talent Score** — Large score display with trend arrow
3. **Score Breakdown** — Radar chart showing 4 sub-scores
4. **Match History** — List of analyzed videos with scores and dates
5. **Highlights Reel** — Auto-generated clips from latest analysis
6. **Movement Heatmap** — Pitch visualization of player positions
7. **Profile Views Counter** — "Your profile was viewed X times by scouts"

### Acceptance Criteria
- [x] Dashboard loads in < 2 seconds
- [x] Radar chart renders correctly on mobile and desktop
- [x] Video highlights are playable inline
- [x] Heatmap renders as pitch overlay
- [x] Score trend shows progression across multiple analyses
- [x] Responsive design (mobile-first)

---

## F7: Scout Search & Discovery

### Description
Search interface for scouts to discover and filter player profiles based on performance data, position, age, and location.

### Search & Filter Parameters

| Filter | Type | Options |
|---|---|---|
| Position | Multi-select | All 11 positions |
| Age Range | Range slider | 10–18 |
| Talent Score Range | Range slider | 0–100 |
| Location / Region | Text + radius | Country, city, km radius |
| Preferred Foot | Select | Left, Right, Both |
| Height Range | Range slider | 120–200 cm |

### Sort Options
- Talent Score (High → Low)
- Most Recent Analysis
- Distance from scout's location
- Most Viewed

### Search Results Card (per player)
- Profile photo + Name + Age
- Position badge
- Talent Score (large)
- Location
- Last analyzed date
- Quick actions: View Profile, Add to Shortlist

### Acceptance Criteria
- [x] Search returns results in < 1 second
- [x] Filters are combinable (AND logic)
- [x] Pagination (20 results per page)
- [x] Search results are sortable
- [x] Clicking a result opens full player profile
- [x] "Add to Shortlist" button on each card

---

## F8: Basic Notification System

### Description
Email + in-app notifications for key events.

### Notification Triggers

| Event | Recipient | Channel |
|---|---|---|
| Video analysis complete | Player | Email + In-app |
| Video analysis failed | Player | Email + In-app |
| Scout viewed your profile | Player | In-app |
| Scout shortlisted you | Player (Pro) | Email + In-app |
| New player matches your saved search | Scout | Email (weekly digest) |
| Account-related (password reset, etc.) | All | Email |

### Acceptance Criteria
- [x] In-app notification bell with unread count
- [x] Notification list with read/unread state
- [x] Email notifications are toggleable in settings
- [x] Notifications link to relevant page (e.g., analysis result)

---

## F9: Scout Shortlist / Favorites

### Description
Scouts can save players to organized shortlists for later review.

### Features
- Add/remove player from shortlist
- Create named lists (e.g., "U16 Strikers — Paris Region")
- View all shortlisted players in a dedicated page
- Add private notes to shortlisted players

### Acceptance Criteria
- [x] One-click shortlist from search results
- [x] Create/rename/delete lists
- [x] Max 10 lists (MVP)
- [x] Private notes per player (500 chars max)
- [x] Export shortlist as CSV

---

## F10: Admin Dashboard

### Description
Internal dashboard for platform administrators to monitor system health and manage content.

### Sections
1. **User Stats** — Total users by role, new registrations/day
2. **Video Stats** — Uploads/day, processing queue length, failure rate
3. **AI Pipeline Health** — Average processing time, error logs
4. **Content Moderation** — Flag/review inappropriate profiles or videos
5. **System Alerts** — Queue backlog warnings, storage thresholds

### Acceptance Criteria
- [x] Protected route, admin role only
- [x] Real-time stats refresh every 60 seconds
- [x] Ability to suspend user accounts
- [x] Ability to manually re-queue failed video analyses
- [x] View system logs and error details

---

## Explicitly Out of Scope (MVP)

| Feature | Reason | Phase |
|---|---|---|
| Real-time live video analysis | Too complex, requires streaming infra | Phase 3 |
| In-app messaging (scout ↔ player) | Build trust first, avoid spam | Phase 2 |
| Mobile native app | Web-first, PWA later | Phase 2 |
| Payment / subscription billing | Manual onboarding for beta | Phase 2 |
| Multi-language support | English + French only MVP | Phase 2 |
| Advanced tactical analysis | Requires formation detection, too complex | Phase 3 |
| Training drill analysis | Different video context, different models | Phase 3 |
| Social features (likes, comments) | Not core to discovery | Phase 2 |
| Agent/intermediary role | Adds legal complexity | Phase 3 |
