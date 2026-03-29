# 03 — User Flows

## Overview

This document defines the critical user journeys through the ScoutLens platform for each user role. Each flow includes step-by-step interactions, decision points, and error states.

---

## Flow 1: Player Registration & Onboarding

```
┌─────────────┐
│  Landing    │
│  Page       │
└──────┬──────┘
       │ Click "Get Discovered"
       ▼
┌─────────────┐
│ Select Role │──── Scout? ──→ Flow 5
│ Player/Scout│
└──────┬──────┘
       │ Select "Player"
       ▼
┌─────────────┐
│ Registration│
│ Form        │
│ - Email     │
│ - Password  │
│ - Full Name │
│ - DOB       │
└──────┬──────┘
       │
       ▼
┌─────────────────┐     Yes    ┌──────────────────┐
│ Age < 16?       │───────────→│ Parental Consent │
│                 │            │ - Guardian Email  │
└──────┬──────────┘            │ - Consent Check   │
       │ No                    └────────┬──────────┘
       ▼                                │
┌─────────────┐                         │
│ Email       │◄────────────────────────┘
│ Verification│
└──────┬──────┘
       │ Click verification link
       ▼
┌─────────────┐
│ Profile     │
│ Setup       │
│ Wizard      │
│ Step 1/3    │
│ - Position  │
│ - Foot      │
│ - Club      │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Step 2/3    │
│ - Height    │
│ - Weight    │
│ - Photo     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Step 3/3    │
│ - Bio       │
│ - Review    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Dashboard   │
│ (Empty      │
│  State)     │
│ CTA: Upload │
│ First Video │
└─────────────┘
```

### Key Decisions

- **Under 16**: Parental consent is mandatory. Guardian receives email with consent link. Account stays in `pending_consent` state until confirmed.
- **Profile photo**: Optional but encouraged. Show completion percentage to incentivize.
- **Skip wizard**: Users can skip steps 2 & 3 but see "Complete your profile" banner on dashboard.

### Error States
- Email already registered → Show "Already have an account? Log in"
- Invalid email format → Inline validation
- Password too weak → Show strength requirements (min 8 chars, 1 number, 1 uppercase)
- Guardian email same as player email → Block with error

---

## Flow 2: Video Upload & Analysis

```
┌─────────────┐
│ Player      │
│ Dashboard   │
└──────┬──────┘
       │ Click "Upload Match Video"
       ▼
┌──────────────────┐
│ Upload Page      │
│                  │
│ ┌──────────────┐ │
│ │ Drag & Drop  │ │
│ │   or Click   │ │
│ │  to Browse   │ │
│ └──────────────┘ │
│                  │
│ Video Guidelines │
│ - 720p minimum   │
│ - 5–120 minutes  │
│ - MP4/MOV/AVI    │
│ - Max 2GB        │
└──────┬───────────┘
       │ File selected
       ▼
┌──────────────────┐     Fail     ┌─────────────┐
│ Client-side      │─────────────→│ Error Toast  │
│ Validation       │              │ "File too    │
│ - Format?        │              │  large/wrong │
│ - Size?          │              │  format"     │
│ - Duration?      │              └─────────────┘
└──────┬───────────┘
       │ Pass
       ▼
┌──────────────────┐
│ Match Details    │
│ Form             │
│ - Match Date     │
│ - Jersey Number* │
│ - Opponent       │
│ - Competition    │
│ - Half           │
└──────┬───────────┘
       │ Submit
       ▼
┌──────────────────┐
│ Upload Progress  │
│ ████████░░ 78%   │
│                  │
│ "Do not close    │
│  this page"      │
└──────┬───────────┘
       │ 100%
       ▼
┌──────────────────┐
│ Upload Complete  │
│                  │
│ Status: QUEUED   │
│ Est. time: ~20m  │
│                  │
│ "We'll email you │
│  when ready"     │
│                  │
│ [Go to Dashboard]│
└──────┬───────────┘
       │
       ▼ (Background)
┌──────────────────┐
│ AI Pipeline      │
│ Processing...    │
│                  │
│ QUEUED →         │
│ PROCESSING →     │
│ ANALYZED ✓       │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Email + In-App   │
│ Notification     │
│ "Analysis Ready!"│
└──────────────────┘
```

### Key Decisions

- **Jersey number is required**: Without it, we cannot identify the specific player in the video. This is the single most important metadata field.
- **Resumable upload**: If connection drops during upload, resume from last chunk on reload.
- **Queue position**: Show approximate queue position and estimated wait time.

### Error States
- Upload fails mid-way → "Upload interrupted. Resume?" button
- Video too short (< 5 min) → "Video must be at least 5 minutes long"
- Free tier limit reached → "Upgrade to Pro for more uploads this month"
- AI analysis fails → Email with "Analysis could not be completed. Common reasons: poor video quality, too dark, camera too far from pitch. [Re-upload]"

---

## Flow 3: Viewing Analysis Results

```
┌─────────────────────┐
│ Notification:       │
│ "Analysis Complete" │
│ [View Results]      │
└──────┬──────────────┘
       │ Click
       ▼
┌──────────────────────────────────┐
│ Analysis Results Page            │
│                                  │
│ ┌───────────────────────────┐    │
│ │ TALENT SCORE              │    │
│ │       72 / 100            │    │
│ │   "Advanced"              │    │
│ │ ▲ +5 from last match      │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌───────────────────────────┐    │
│ │ Score Breakdown (Radar)   │    │
│ │                           │    │
│ │     Activity: 68          │    │
│ │     Ball Inv.: 78         │    │
│ │     Offensive: 74         │    │
│ │     Consistency: 65       │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌───────────────────────────┐    │
│ │ Key Stats                 │    │
│ │                           │    │
│ │ Distance: ~4.2 km         │    │
│ │ Sprints: 12               │    │
│ │ Ball Possession: 8.5%     │    │
│ │ Shots: 3                  │    │
│ │ Goals: 1                  │    │
│ │ Pass Accuracy: 68%        │    │
│ │ Top Speed: ~28 km/h       │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌───────────────────────────┐    │
│ │ Highlights (5 clips)      │    │
│ │ ▶ Goal – 20:45           │    │
│ │ ▶ Sprint – 12:30         │    │
│ │ ▶ Shot – 34:10           │    │
│ │ ▶ Pass – 8:22            │    │
│ │ ▶ Dribble – 41:05        │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌───────────────────────────┐    │
│ │ Movement Heatmap          │    │
│ │ [Pitch visualization]     │    │
│ └───────────────────────────┘    │
│                                  │
│ [Share Results] [Download PDF]   │
└──────────────────────────────────┘
```

### Key Decisions

- **Confidence indicator**: Show "AI Confidence: 72%" badge so users understand these are estimates
- **Comparison**: If previous analyses exist, show trend arrows (↑↓) next to each metric
- **Share**: Generate a public shareable link with limited data (score + highlights only)

---

## Flow 4: Scout Search & Player Discovery

```
┌─────────────┐
│ Scout       │
│ Dashboard   │
└──────┬──────┘
       │ Click "Discover Players"
       ▼
┌─────────────────────────────────────────┐
│ Search & Filters Panel                  │
│                                         │
│ Position: [ST] [RW] [LW]              │
│ Age:      [14] ────●──── [16]          │
│ Score:    [50] ────●──── [100]         │
│ Location: [Paris, France] [50km]       │
│ Foot:     [Any ▼]                      │
│                                         │
│ [Search]  [Reset]  [Save Search]       │
└──────┬──────────────────────────────────┘
       │ Click Search
       ▼
┌─────────────────────────────────────────┐
│ Results: 47 players found               │
│ Sort by: [Talent Score ▼]               │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ★ Ahmed Benali        Score: 78    │ │
│ │ ST · 15 yrs · Paris   ⚽ 3 goals  │ │
│ │ Last analyzed: 2 days ago          │ │
│ │ [View Profile] [+ Shortlist]       │ │
│ ├─────────────────────────────────────┤ │
│ │ ★ Lucas Martin        Score: 74    │ │
│ │ RW · 14 yrs · Lyon    ⚽ 1 goal   │ │
│ │ Last analyzed: 5 days ago          │ │
│ │ [View Profile] [+ Shortlist]       │ │
│ ├─────────────────────────────────────┤ │
│ │ ★ Sofia Rossi         Score: 71    │ │
│ │ ST · 16 yrs · Nice    ⚽ 2 goals  │ │
│ │ ...                                │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [1] [2] [3] ... [5] Next →             │
└──────┬──────────────────────────────────┘
       │ Click "View Profile"
       ▼
┌─────────────────────────────────────────┐
│ Player Public Profile                   │
│                                         │
│ ┌──────┐  Ahmed Benali                  │
│ │ 📷   │  Striker · 15 years old        │
│ │      │  Paris, France                 │
│ └──────┘  FC Paris Academy              │
│           Right-footed · 175cm · 68kg   │
│                                         │
│ ── Latest Talent Score ─────────────    │
│    78 / 100  "Elite Potential"          │
│    ▲ +4 trend (last 3 matches)          │
│                                         │
│ ── Score History ───────────────────    │
│    Match 1: 71  Match 2: 74  Match 3: 78│
│                                         │
│ ── Highlights ──────────────────────    │
│    ▶ Best Goal    ▶ Best Sprint         │
│    ▶ Best Pass    ▶ Best Dribble        │
│                                         │
│ ── Heatmap (Last Match) ───────────    │
│    [Pitch visualization]                │
│                                         │
│ [+ Add to Shortlist] [Contact Player]  │
│ (Contact requires Scout Pro)            │
└─────────────────────────────────────────┘
```

### Key Decisions

- **Contact gating**: Free scouts can view profiles but must upgrade to contact players
- **Saved searches**: Scouts can save filter combinations and receive weekly email digests of new matches
- **Privacy**: Player's exact DOB and address are never shown — only age and city/region

---

## Flow 5: Scout Registration

```
┌─────────────┐
│ Landing     │
│ Page        │
└──────┬──────┘
       │ Click "I'm a Scout"
       ▼
┌──────────────────┐
│ Scout Registration│
│ - Email           │
│ - Password        │
│ - Full Name       │
│ - Organization    │
│ - Role/Title      │
│ - Country         │
│ - Phone (optional)│
└──────┬───────────┘
       │ Submit
       ▼
┌──────────────────┐
│ Email             │
│ Verification      │
└──────┬───────────┘
       │ Verified
       ▼
┌──────────────────┐
│ Scout Dashboard  │
│ - Discover CTA   │
│ - Shortlists     │
│ - Saved Searches │
│ - Notifications  │
└──────────────────┘
```

### Key Decisions

- **No verification of scout credentials for MVP**: We accept self-declared scouts. Phase 2 adds verification badges.
- **Organization field**: Optional but encourages trust. Shown on scout's profile if they contact a player.

---

## Flow 6: Notification Interactions

### Player Notification Flow

```
Event: Scout views player profile
       │
       ▼
┌──────────────────────────┐
│ In-App: 🔔 (1)           │
│ "A scout viewed your     │
│  profile"                 │
│ [View your profile]       │
└──────────────────────────┘

Event: Scout adds to shortlist (Pro player only)
       │
       ▼
┌──────────────────────────┐
│ In-App + Email:           │
│ "A scout from [Org] added │
│  you to their shortlist"  │
│ [View your profile]       │
└──────────────────────────┘

Event: Video analysis complete
       │
       ▼
┌──────────────────────────┐
│ In-App + Email:           │
│ "Your match analysis is   │
│  ready! Score: 72"        │
│ [View Analysis]           │
└──────────────────────────┘
```

### Scout Notification Flow (Weekly Digest)

```
Every Monday 9:00 AM:
       │
       ▼
┌──────────────────────────┐
│ Email:                    │
│ "12 new players match     │
│  your saved search"       │
│                           │
│ Top 3 matches:            │
│ - Ahmed B. (78) ST, Paris │
│ - Lucas M. (74) RW, Lyon  │
│ - Sofia R. (71) ST, Nice  │
│                           │
│ [View All on ScoutLens]   │
└──────────────────────────┘
```

---

## Flow 7: Error & Edge Case Handling

| Scenario | System Response |
|---|---|
| User uploads non-video file | Toast: "Please upload a video file (MP4, MOV, AVI, MKV)" |
| Video has no audio/visual of football | AI detects < 5% ball frames → "We couldn't detect football activity in this video" |
| Camera angle too wide, no player tracking possible | Analysis completes with low confidence warning |
| User uploads same video twice | Detect duplicate hash → "This video has already been uploaded" |
| AI pipeline crashes mid-analysis | Auto-retry once. If second failure → email user with apology + manual review option |
| Scout searches with no results | "No players match your filters. Try broadening your search." with suggested filter changes |
| User on free tier tries restricted feature | Inline upgrade prompt: "This feature is available on Pro. Upgrade for $9.99/mo" |
| Session expires | Redirect to login with "Session expired, please log in again" |

---

## Flow Summary Matrix

| Flow | User Role | Priority | Screens Touched |
|---|---|---|---|
| Registration & Onboarding | Player | P0 | 5 |
| Video Upload & Analysis | Player | P0 | 4 |
| View Analysis Results | Player | P0 | 1 (complex) |
| Scout Search & Discovery | Scout | P0 | 3 |
| Scout Registration | Scout | P0 | 3 |
| Notifications | All | P1 | 2 |
| Error Handling | All | P0 | Various |
