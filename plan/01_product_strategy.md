# 01 — Product Strategy

## 1. Vision Statement

**ScoutLens** is an AI-powered platform that democratizes football talent discovery by transforming raw match footage into structured, data-driven player performance reports — giving every youth player (U12–U18) a fair chance to be seen by scouts, regardless of geography or socioeconomic background.

---

## 2. Problem Statement

| Pain Point | Who Feels It | Current Workaround |
|---|---|---|
| 95%+ of talented youth players are never seen by a professional scout | Players & Parents | Pay for expensive showcases, hope to be noticed locally |
| Scouts can only physically attend ~2-3 matches/week | Scouts & Clubs | Rely on word-of-mouth, agent networks, biased referrals |
| No standardized, objective metric exists for youth performance | Academies & Coaches | Subjective coach reports, inconsistent grading |
| Match video exists but is unstructured and unwatchable at scale | Everyone | Scouts skip 90% of footage; parents share raw phone videos |

---

## 3. Target Market

### Primary Segments (MVP)

| Segment | Size Estimate | Willingness to Pay | Priority |
|---|---|---|---|
| **Parents of U12–U18 players** | ~50M globally (organized youth football) | Medium ($5–20/mo) | 🔴 High |
| **Youth football academies** | ~200K worldwide | High ($50–200/mo) | 🔴 High |
| **Independent scouts / agents** | ~15K active globally | High ($30–100/mo) | 🟡 Medium |

### Secondary Segments (Phase 2)

- Professional club scouting departments
- National football federations
- Sports scholarship programs (US, UK, AU)

### Geographic Focus (MVP Launch)

1. **France** — Strong youth football culture, accessible market, founder proximity
2. **UK** — Largest organized youth football ecosystem in Europe
3. **US** — Growing soccer market, high willingness to pay

---

## 4. Competitive Landscape

| Competitor | What They Do | Weakness We Exploit |
|---|---|---|
| **Wyscout / InStat** | Professional-level match analysis | No youth focus, $$$, requires broadcast-quality video |
| **Hudl** | Video hosting for sports teams | No AI analysis, no scouting marketplace |
| **PlayerMaker / Catapult** | Wearable sensor-based tracking | Requires hardware, expensive, no video analysis |
| **AiScout** | Mobile drills with pose estimation | Drills only — no real match analysis |
| **Coach's Eye** | Slow-motion video annotation | Manual, no AI, no discovery marketplace |

### Our Differentiation

1. **Match video analysis** (not drills) — real game context
2. **No hardware required** — phone camera or existing match footage
3. **Two-sided marketplace** — connects players to scouts directly
4. **Structured Talent Score** — objective, comparable metric
5. **Affordable** — accessible to grassroots players, not just elite academies

---

## 5. Value Proposition

### For Players / Parents
> *"Upload your match video. Get an AI-generated performance report with a Talent Score. Be visible to scouts searching for players like you."*

### For Scouts
> *"Search thousands of analyzed player profiles by position, age, region, and performance metrics. Watch AI-highlighted key moments instead of full 90-minute videos."*

### For Academies / Coaches
> *"Track your squad's development over time with consistent, objective performance data from every match."*

---

## 6. Business Model (MVP)

| Revenue Stream | Model | Price Point |
|---|---|---|
| **Player Free Tier** | 1 video/month, basic report | $0 |
| **Player Pro** | Unlimited videos, full reports, scout visibility | $9.99/mo |
| **Scout Basic** | Search & view up to 20 profiles/month | $29.99/mo |
| **Scout Pro** | Unlimited search, saved lists, alerts, contact | $79.99/mo |
| **Academy Plan** | Bulk upload, team analytics, up to 30 players | $149.99/mo |

### Unit Economics Target (Month 12)

- **CAC** (Player): < $5 (organic + social media)
- **CAC** (Scout): < $50 (targeted outreach)
- **LTV** (Player Pro): $120 (12-month avg retention)
- **LTV** (Scout Pro): $960 (12-month avg retention)
- **Gross Margin Target**: > 60% (after cloud/AI compute costs)

---

## 7. Go-To-Market Strategy

### Phase 1: Community Seeding (Weeks 1–6 post-launch)

1. Partner with **5–10 local youth football clubs** in France for free beta access
2. Run a **"Get Scouted" social media campaign** on Instagram/TikTok showing before/after (raw video → AI report)
3. Reach out to **20 independent scouts** for free Scout Pro access in exchange for feedback
4. Create YouTube content: "How AI is changing football scouting"

### Phase 2: Growth Engine (Weeks 7–16)

1. Launch **referral program**: players invite teammates → both get free Pro month
2. Attend **2-3 youth football tournaments** with a booth + live demo
3. Partner with **football content creators** (YouTube, TikTok) for authentic reviews
4. Submit to **Product Hunt**, Hacker News, relevant sports-tech press

### Phase 3: Monetization Push (Weeks 17–24)

1. Convert free beta users to paid plans
2. Launch academy sales outreach
3. Introduce annual plans with discount
4. Begin collecting case studies / testimonials for investor deck

---

## 8. Key Metrics (KPIs)

| Metric | Week 4 Target | Week 12 Target | Month 6 Target |
|---|---|---|---|
| Registered Players | 200 | 1,000 | 5,000 |
| Videos Uploaded | 100 | 800 | 5,000 |
| Videos Analyzed (AI) | 80 | 700 | 4,500 |
| Registered Scouts | 10 | 50 | 200 |
| Paid Subscriptions | 0 | 50 | 500 |
| MRR | $0 | $500 | $5,000 |
| AI Analysis Accuracy | 60% | 70% | 80% |

---

## 9. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI accuracy too low for user trust | High | Critical | Start with simple, reliable metrics; be transparent about "beta" status; supplement with manual review |
| Low-quality uploaded video | High | High | Provide video recording guidelines; reject unusable uploads with clear feedback |
| Scouts don't see value in AI scores | Medium | High | Focus on time-saving (highlights, search) not just scores; iterate on scout feedback |
| Data privacy (minors) | Medium | Critical | GDPR/COPPA compliance from day 1; parental consent flow; data minimization |
| Cloud costs spike with video processing | Medium | High | Rate-limit free tier; optimize pipeline; use spot instances |
| Competitor launches similar product | Low | Medium | Speed to market + community moat; iterate faster |

---

## 10. Success Criteria for MVP

The MVP is successful if, after 12 weeks of development + 4 weeks of beta:

- [ ] 500+ player profiles created
- [ ] 300+ videos successfully analyzed
- [ ] AI Talent Score correlates with coach subjective ratings at > 0.5 correlation coefficient
- [ ] 20+ scouts actively using the search dashboard
- [ ] Net Promoter Score > 30 from beta users
- [ ] Median video analysis turnaround < 10 minutes
- [ ] System handles 50 concurrent uploads without downtime
