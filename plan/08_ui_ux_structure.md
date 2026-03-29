# 08 — UI/UX Structure

## Design Philosophy

ScoutLens should feel like a **modern sports analytics platform** — clean, data-rich, but not overwhelming. Think **Wyscout meets Linear meets Strava**.

### Design Principles
1. **Data-forward**: Scores, stats, and charts are the heroes — not walls of text
2. **Mobile-first**: 70%+ of youth players will access via phone
3. **Dark mode default**: Sports apps feel premium in dark mode
4. **Glassmorphism + gradients**: Subtle glass effects on cards, gradient accents
5. **Micro-animations**: Every interaction should feel responsive (hover, click, load)
6. **Progressive disclosure**: Show simple views first, details on demand

---

## Color System

### Primary Palette (Dark Theme)

| Token | Hex | Usage |
|---|---|---|
| `--bg-primary` | `#0A0E17` | Page background |
| `--bg-secondary` | `#111827` | Card backgrounds |
| `--bg-tertiary` | `#1F2937` | Input backgrounds, hover states |
| `--surface-glass` | `rgba(255,255,255,0.06)` | Glass cards |
| `--border-subtle` | `rgba(255,255,255,0.08)` | Card borders |
| `--text-primary` | `#F9FAFB` | Headings, primary text |
| `--text-secondary` | `#9CA3AF` | Descriptions, labels |
| `--text-muted` | `#6B7280` | Timestamps, meta |

### Accent Colors

| Token | Hex | Usage |
|---|---|---|
| `--accent-primary` | `#3B82F6` | Buttons, links, active states |
| `--accent-gradient` | `linear-gradient(135deg, #3B82F6, #8B5CF6)` | Premium features, CTAs |
| `--score-exceptional` | `#10B981` | Score 86–100 |
| `--score-elite` | `#3B82F6` | Score 71–85 |
| `--score-advanced` | `#F59E0B` | Score 51–70 |
| `--score-competitive` | `#F97316` | Score 31–50 |
| `--score-developing` | `#EF4444` | Score 0–30 |

### Gradient Accents

```css
/* Score card glow */
.score-glow {
  background: linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.15));
  border: 1px solid rgba(59,130,246,0.2);
  backdrop-filter: blur(20px);
}

/* Premium badge */
.pro-badge {
  background: linear-gradient(135deg, #F59E0B, #EF4444);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

---

## Typography

### Font Stack

```css
/* Headings */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

/* Body */
font-family: 'Inter', sans-serif;

/* Monospace (scores, stats) */
font-family: 'JetBrains Mono', 'SF Mono', monospace;
```

### Scale

| Element | Size | Weight | Line Height |
|---|---|---|---|
| H1 (Page title) | 32px / 2rem | 700 | 1.2 |
| H2 (Section title) | 24px / 1.5rem | 600 | 1.3 |
| H3 (Card title) | 18px / 1.125rem | 600 | 1.4 |
| Body | 16px / 1rem | 400 | 1.6 |
| Small | 14px / 0.875rem | 400 | 1.5 |
| Caption | 12px / 0.75rem | 500 | 1.4 |
| Score (large) | 64px / 4rem | 800 | 1.0 |
| Score (medium) | 36px / 2.25rem | 700 | 1.0 |

---

## Page Layouts

### 1. Landing Page (Public)

```
┌────────────────────────────────────────────────────────┐
│ NAVBAR                                                  │
│ [Logo: ScoutLens]         [Log In]  [Get Discovered →] │
├────────────────────────────────────────────────────────┤
│                                                        │
│          ┌─────────────────────────────────┐           │
│          │       HERO SECTION              │           │
│          │                                 │           │
│          │  "Every talent deserves         │           │
│          │   to be discovered"             │           │
│          │                                 │           │
│          │  Upload your match video.       │           │
│          │  Get AI-powered performance     │           │
│          │  scores. Be seen by scouts.     │           │
│          │                                 │           │
│          │  [Get Started Free →]           │           │
│          │  [I'm a Scout →]               │           │
│          │                                 │           │
│          │  ┌───────────────────────────┐  │           │
│          │  │ Animated demo:            │  │           │
│          │  │ Video → AI Processing →   │  │           │
│          │  │ Score Card (72/100)       │  │           │
│          │  └───────────────────────────┘  │           │
│          └─────────────────────────────────┘           │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  HOW IT WORKS (3 steps)                                │
│                                                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │ 1. 📹    │  │ 2. 🤖    │  │ 3. ⭐    │             │
│  │ Upload   │  │ AI       │  │ Get      │             │
│  │ your     │  │ analyzes │  │ discovered│             │
│  │ match    │  │ your     │  │ by scouts│             │
│  │ video    │  │ play     │  │          │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  DEMO ANALYSIS CARD (interactive)                      │
│  ┌────────────────────────────────────────┐            │
│  │  ┌─────────┐                          │            │
│  │  │ Photo   │  Ahmed B.  ·  15 yrs     │            │
│  │  │         │  Striker  ·  Paris        │            │
│  │  └─────────┘                          │            │
│  │                                        │            │
│  │  TALENT SCORE                          │            │
│  │  ████████░░  72 / 100                 │            │
│  │  "Advanced"                            │            │
│  │                                        │            │
│  │  [Radar Chart]  [Key Stats]           │            │
│  └────────────────────────────────────────┘            │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  SOCIAL PROOF / STATS                                  │
│  "500+ players analyzed  ·  50+ scouts  ·  3 countries"│
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  PRICING (3 columns)                                   │
│  [Free]  [Player Pro - $9.99/mo]  [Scout Pro - $79.99] │
│                                                        │
├────────────────────────────────────────────────────────┤
│  FOOTER                                                │
│  © ScoutLens 2026  ·  Privacy  ·  Terms  ·  Contact   │
└────────────────────────────────────────────────────────┘
```

---

### 2. Player Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│ SIDEBAR (Desktop)        │ MAIN CONTENT                     │
│                          │                                   │
│ ┌──────────────────┐     │ ┌─────────────────────────────┐  │
│ │ ScoutLens Logo   │     │ │ Welcome back, Ahmed! 👋      │  │
│ └──────────────────┘     │ │                             │  │
│                          │ │ Profile Completion: 85%     │  │
│ 📊 Dashboard             │ │ ██████████████░░░░ 85%      │  │
│ 📹 Upload Video          │ └─────────────────────────────┘  │
│ 📈 My Analyses           │                                   │
│ 👤 My Profile            │ ┌──────────────┐ ┌────────────┐  │
│ 🔔 Notifications (3)     │ │ TALENT SCORE │ │ PROFILE    │  │
│ ⚙️ Settings              │ │              │ │ VIEWS      │  │
│                          │ │    72        │ │            │  │
│                          │ │   ▲ +5      │ │   24       │  │
│ ┌──────────────────┐     │ │ "Advanced"   │ │  this week │  │
│ │ [Upgrade to Pro] │     │ └──────────────┘ └────────────┘  │
│ └──────────────────┘     │                                   │
│                          │ ┌─────────────────────────────┐  │
│                          │ │ SCORE BREAKDOWN              │  │
│                          │ │                              │  │
│                          │ │   ┌───────────────────┐     │  │
│                          │ │   │  Radar Chart       │     │  │
│                          │ │   │                     │     │  │
│                          │ │   │   Activity: 68     │     │  │
│                          │ │   │   Ball Inv: 78     │     │  │
│                          │ │   │   Offensive: 74    │     │  │
│                          │ │   │   Consistency: 65  │     │  │
│                          │ │   └───────────────────┘     │  │
│                          │ └─────────────────────────────┘  │
│                          │                                   │
│                          │ ┌─────────────────────────────┐  │
│                          │ │ RECENT MATCHES               │  │
│                          │ │                              │  │
│                          │ │ Mar 20  vs FC Lyon    72 ⭐  │  │
│                          │ │ Mar 13  vs AS Monaco  71 ⭐  │  │
│                          │ │ Mar 06  vs PSG U16   68 ⭐  │  │
│                          │ │                              │  │
│                          │ │ [View All] [Upload New →]   │  │
│                          │ └─────────────────────────────┘  │
│                          │                                   │
│                          │ ┌─────────────────────────────┐  │
│                          │ │ HIGHLIGHTS REEL              │  │
│                          │ │ ▶ Best Goal  ▶ Sprint  ...  │  │
│                          │ └─────────────────────────────┘  │
└──────────────────────────┴───────────────────────────────────┘
```

**Mobile Layout:** Sidebar collapses to bottom tab bar with icons: Dashboard, Upload, Analyses, Profile, More.

---

### 3. Video Upload Page

```
┌──────────────────────────────────────────┐
│ Upload Match Video                        │
│                                          │
│ ┌──────────────────────────────────────┐ │
│ │                                      │ │
│ │  ┌────────────────────────────────┐  │ │
│ │  │                                │  │ │
│ │  │   📁 Drag & drop your video   │  │ │
│ │  │      or click to browse       │  │ │
│ │  │                                │  │ │
│ │  │   MP4, MOV, AVI · Max 2GB    │  │ │
│ │  │   720p minimum · 5-120 min   │  │ │
│ │  │                                │  │ │
│ │  └────────────────────────────────┘  │ │
│ │                                      │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ ── Match Details ──────────────────────  │
│                                          │
│ Match Date *      [2026-03-20        ]  │
│ Jersey Number *   [9                 ]  │
│ Opponent          [FC Lyon U16       ]  │
│ Competition       [Regional League   ]  │
│ Half              [Full Match ▼      ]  │
│                                          │
│ ── Recording Tips ─────────────────────  │
│ 💡 Place camera at midfield, elevated    │
│ 💡 Keep camera stable (use tripod)       │
│ 💡 Ensure good lighting                  │
│ 💡 Record in landscape mode              │
│                                          │
│              [Upload & Analyze →]        │
│                                          │
└──────────────────────────────────────────┘

── Upload Progress State ──

┌──────────────────────────────────────────┐
│ Uploading...                              │
│                                          │
│ ████████████████████░░░░░░░░ 68%        │
│ 687 MB / 1.01 GB  ·  ~2 min remaining  │
│                                          │
│ ⚠️ Please don't close this page          │
│                                          │
│              [Cancel Upload]             │
└──────────────────────────────────────────┘

── Processing State ──

┌──────────────────────────────────────────┐
│ ✅ Upload Complete                        │
│                                          │
│ Your video is queued for analysis        │
│ Position in queue: 3                     │
│ Estimated time: ~20 minutes             │
│                                          │
│ 🤖 Processing:                           │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░ Queued       │
│                                          │
│ We'll notify you when it's ready!        │
│                                          │
│ [Go to Dashboard →]                      │
└──────────────────────────────────────────┘
```

---

### 4. Analysis Results Page

```
┌──────────────────────────────────────────────────────────┐
│ Match Analysis: vs FC Lyon · March 20, 2026              │
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │                  TALENT SCORE                         ││
│ │                                                       ││
│ │                    72                                  ││
│ │                  ───────                               ││
│ │                  / 100                                 ││
│ │                                                       ││
│ │              "Advanced"  ▲ +4                         ││
│ │                                                       ││
│ │         AI Confidence: 74%  ·  v1.0.0                ││
│ │                                                       ││
│ │  ┌─────────────────────────────────────────────┐     ││
│ │  │ Score Breakdown          Trend              │     ││
│ │  │                                             │     ││
│ │  │  ┌──────────────┐  ┌─────────────────┐     │     ││
│ │  │  │ RADAR CHART  │  │ LINE CHART      │     │     ││
│ │  │  │              │  │                 │     │     ││
│ │  │  │  Activity 68 │  │  68 → 71 → 72  │     │     ││
│ │  │  │  Ball    78  │  │  ▲ Improving    │     │     ││
│ │  │  │  Attack  74  │  │                 │     │     ││
│ │  │  │  Consist 65  │  │                 │     │     ││
│ │  │  └──────────────┘  └─────────────────┘     │     ││
│ │  └─────────────────────────────────────────────┘     ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ KEY STATISTICS                                        ││
│ │                                                       ││
│ │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐      ││
│ │  │ 4.2  │ │  12  │ │ 8.5% │ │  3   │ │  1   │      ││
│ │  │  km  │ │sprint│ │poss. │ │shots │ │goals │      ││
│ │  │ dist.│ │      │ │      │ │      │ │      │      ││
│ │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘      ││
│ │                                                       ││
│ │  Pass Accuracy: 68% (15/22)                          ││
│ │  Top Speed: ~28.5 km/h                               ││
│ │  Active Time: 72%                                     ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ HIGHLIGHTS                                            ││
│ │                                                       ││
│ │  ┌──────────┐ ┌──────────┐ ┌──────────┐             ││
│ │  │ ▶ GOAL   │ │ ▶ SHOT   │ │ ▶ SPRINT │             ││
│ │  │ 20:45    │ │ 34:10    │ │ 12:30    │             ││
│ │  │ 82% conf │ │ 75% conf │ │ 70% conf │             ││
│ │  └──────────┘ └──────────┘ └──────────┘             ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ MOVEMENT HEATMAP                                      ││
│ │                                                       ││
│ │  ┌─────────────────────────────────────┐             ││
│ │  │                                     │             ││
│ │  │    [Football pitch with heatmap     │             ││
│ │  │     overlay showing player          │             ││
│ │  │     movement patterns]              │             ││
│ │  │                                     │             ││
│ │  └─────────────────────────────────────┘             ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ [Share Results]  [Download PDF]  [Back to Dashboard]    │
└──────────────────────────────────────────────────────────┘
```

---

### 5. Scout Discovery Page

```
┌──────────────────────────────────────────────────────────┐
│ Discover Players                                         │
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ FILTERS                                               ││
│ │                                                       ││
│ │ Position:  [ST] [CF] [RW] [LW] [CAM] [CM] ...       ││
│ │            (toggle chips, multi-select)                ││
│ │                                                       ││
│ │ Age:       [14] ━━━━━●━━━━━━━ [16]                  ││
│ │ Score:     [50] ━━━━━━━━●━━━ [100]                  ││
│ │ Location:  [ Paris, France      🔍 ] [50km ▼]       ││
│ │ Foot:      [Any ▼]                                   ││
│ │                                                       ││
│ │ [🔍 Search]  [↻ Reset]  [💾 Save Search]             ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ 47 players found · Sorted by Talent Score ▼             │
│                                                          │
│ ┌──────────────────────────────────────────────┐        │
│ │  ┌─────┐  Ahmed Benali              72 ⭐    │        │
│ │  │ 📷  │  ST · 15 yrs · Paris               │        │
│ │  │     │  FC Paris Academy                    │        │
│ │  └─────┘  ⚽ 3 goals · 🏃 12 sprints · 📅 2d│        │
│ │                                               │        │
│ │  [View Profile →]  [+ Shortlist ▼]           │        │
│ ├──────────────────────────────────────────────┤        │
│ │  ┌─────┐  Lucas Martin             74 ⭐     │        │
│ │  │ 📷  │  RW · 14 yrs · Lyon                │        │
│ │  │     │  OL Academy                          │        │
│ │  └─────┘  ⚽ 1 goal · 🏃 15 sprints · 📅 5d │        │
│ │                                               │        │
│ │  [View Profile →]  [+ Shortlist ▼]           │        │
│ ├──────────────────────────────────────────────┤        │
│ │  ... more results ...                         │        │
│ └──────────────────────────────────────────────┘        │
│                                                          │
│ [1] [2] [3] [Next →]                                    │
└──────────────────────────────────────────────────────────┘
```

---

### 6. Player Public Profile (Scout View)

```
┌──────────────────────────────────────────────────────────┐
│ ← Back to Search                                         │
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │  ┌────────┐                                           ││
│ │  │        │  Ahmed Benali                             ││
│ │  │  PHOTO │  Striker · Right-footed                   ││
│ │  │        │  15 years old · Paris, France             ││
│ │  └────────┘  FC Paris Academy · 6 years experience    ││
│ │              175 cm · 68 kg                           ││
│ │                                                       ││
│ │  "Passionate striker with pace and clinical finishing" ││
│ │                                                       ││
│ │  [+ Add to Shortlist]  [📧 Contact] (Pro only)       ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ PERFORMANCE OVERVIEW                                  ││
│ │                                                       ││
│ │  ┌─────────────────┐  ┌──────────────────────┐      ││
│ │  │ Latest Score    │  │ Score History         │      ││
│ │  │                 │  │                      │      ││
│ │  │     72 / 100    │  │  68  71  72          │      ││
│ │  │   "Advanced"    │  │   ↗  ↗               │      ││
│ │  │   ▲ +4 trend    │  │                      │      ││
│ │  │                 │  │ [Line chart]         │      ││
│ │  └─────────────────┘  └──────────────────────┘      ││
│ │                                                       ││
│ │  ┌──────────────────────────────────────────────┐    ││
│ │  │ Radar Chart (all 4 sub-scores)               │    ││
│ │  └──────────────────────────────────────────────┘    ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ MATCH HIGHLIGHTS                                      ││
│ │                                                       ││
│ │  ┌────────────┐ ┌────────────┐ ┌────────────┐       ││
│ │  │ ▶ Goal     │ │ ▶ Sprint   │ │ ▶ Pass     │       ││
│ │  │ 20:45      │ │ 12:30      │ │ 8:22       │       ││
│ │  └────────────┘ └────────────┘ └────────────┘       ││
│ └───────────────────────────────────────────────────────┘│
│                                                          │
│ ┌───────────────────────────────────────────────────────┐│
│ │ MOVEMENT HEATMAP (Latest Match)                       ││
│ │ [Pitch visualization]                                 ││
│ └───────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

---

## Component Library

### Core Components

| Component | Description | Usage Frequency |
|---|---|---|
| `ScoreCard` | Large talent score display with label and trend | Dashboard, Analysis, Profile |
| `RadarChart` | 4-axis radar for sub-scores | Dashboard, Analysis, Profile |
| `StatTile` | Single metric display (icon + value + label) | Analysis page |
| `PlayerCard` | Search result card with photo, name, score | Scout search |
| `VideoThumbnail` | Video preview with play button overlay | Highlights |
| `HeatmapViewer` | Pitch image with heatmap overlay | Analysis, Profile |
| `UploadZone` | Drag-and-drop file upload area | Upload page |
| `ProgressBar` | Upload/processing progress indicator | Upload flow |
| `StatusBadge` | Video status pill (Queued, Processing, etc.) | Video list |
| `FilterChips` | Toggle-able position/filter chips | Scout search |
| `RangeSlider` | Dual-handle range slider | Scout search |
| `NotificationBell` | Bell icon with unread count badge | Navbar |
| `NotificationItem` | Single notification row | Notification panel |
| `EmptyState` | Illustrated empty state with CTA | Various |

### Score Card Component Specification

```
┌─────────────────────────────────────┐
│         ┌──────────────┐            │
│         │              │            │
│         │     72       │            │ ← Monospace, 64px, bold
│         │    ─────     │            │
│         │   / 100      │            │ ← Text secondary, 18px
│         │              │            │
│         └──────────────┘            │
│     "Advanced"  ▲ +5               │ ← Score label + trend
│                                     │
│  ┌─────────────────────────────┐   │
│  │ █████████████████░░░░░ 72%  │   │ ← Progress ring or bar
│  └─────────────────────────────┘   │
│                                     │
│  Glass background                   │ ← backdrop-filter: blur(20px)
│  Colored glow based on score tier   │ ← box-shadow with tier color
└─────────────────────────────────────┘
```

---

## Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|---|---|---|
| Mobile | < 640px | Single column, bottom tab nav, stacked cards |
| Tablet | 640–1024px | 2-column grid, collapsible sidebar |
| Desktop | 1024–1440px | Sidebar + main content, 3-column search results |
| Wide | > 1440px | Max-width container (1400px), centered |

---

## Animation Specifications

### Page Transitions
```css
/* Fade + slide up on page entry */
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-enter {
  animation: pageEnter 0.3s ease-out;
}
```

### Score Counter Animation
```css
/* Count up from 0 to final score on load */
/* Implemented via React spring or Framer Motion */
/* Duration: 1.2s, easing: ease-out */
```

### Card Hover Effects
```css
.card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
```

### Skeleton Loading
```css
/* Pulse animation for loading states */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-secondary) 25%,
    var(--bg-tertiary) 50%,
    var(--bg-secondary) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8px;
}
```

---

## Page Count Summary

| # | Page | Route | Auth Required | Role |
|---|---|---|---|---|
| 1 | Landing | `/` | No | — |
| 2 | Login | `/login` | No | — |
| 3 | Register | `/register` | No | — |
| 4 | Forgot Password | `/forgot-password` | No | — |
| 5 | Player Dashboard | `/dashboard` | Yes | PLAYER |
| 6 | Upload Video | `/upload` | Yes | PLAYER |
| 7 | Analysis Results | `/analysis/:id` | Yes | PLAYER |
| 8 | Player Profile Edit | `/profile/edit` | Yes | PLAYER |
| 9 | Public Player Profile | `/player/:id` | Yes | SCOUT |
| 10 | Scout Dashboard | `/scout/dashboard` | Yes | SCOUT |
| 11 | Scout Discover | `/scout/discover` | Yes | SCOUT |
| 12 | Scout Shortlists | `/scout/shortlists` | Yes | SCOUT |
| 13 | Notifications | `/notifications` | Yes | ALL |
| 14 | Settings | `/settings` | Yes | ALL |
| 15 | Admin Dashboard | `/admin` | Yes | ADMIN |

**Total: 15 pages** for MVP.
