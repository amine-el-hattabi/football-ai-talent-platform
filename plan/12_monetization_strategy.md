# 12 — Monetization Strategy

## Revenue Model Overview

ScoutLens uses a **freemium SaaS model** with two-sided monetization (players *and* scouts). Revenue comes from subscription tiers, with future expansion into marketplace transactions and enterprise licensing.

```
                    Revenue Streams
                         │
          ┌──────────────┼──────────────┐
          │              │              │
     ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
     │ Player  │   │  Scout  │   │ Academy │
     │  Subs   │   │  Subs   │   │  Plans  │
     └────┬────┘   └────┬────┘   └────┬────┘
          │              │              │
    MVP Phase 1    MVP Phase 1    Phase 2
```

---

## 1. Pricing Tiers

### Player Plans

| Feature | Free | Pro ($9.99/mo) | Elite ($19.99/mo) |
|---|---|---|---|
| Profile creation | ✅ | ✅ | ✅ |
| Video uploads | 1/month | 5/month | Unlimited |
| AI analysis | Basic (3 metrics) | Full (all metrics + highlights) | Full + comparison |
| Talent Score | ✅ | ✅ | ✅ + historical trends |
| Highlight clips | 2 per video | All per video | All + custom edits |
| Heatmap | ❌ | ✅ | ✅ |
| Scout visibility | Limited (score only) | Full profile | Full + boosted ranking |
| Notification: scout viewed | ❌ | ✅ (count only) | ✅ (who viewed) |
| Share results link | ❌ | ✅ | ✅ |
| PDF report download | ❌ | ❌ | ✅ |
| Priority processing | ❌ | ❌ | ✅ (queue jump) |

**Annual Plans**: 20% discount → $95.88/yr (Pro), $191.88/yr (Elite)

### Scout Plans

| Feature | Basic ($29.99/mo) | Pro ($79.99/mo) | Enterprise (Custom) |
|---|---|---|---|
| Player search | ✅ | ✅ | ✅ |
| Profile views | 20/month | Unlimited | Unlimited |
| Shortlists | 3 lists, 10 players each | 10 lists, 50 players each | Unlimited |
| Saved searches | 2 | 10 | Unlimited |
| Weekly digest email | ❌ | ✅ | ✅ |
| Export CSV | ❌ | ✅ | ✅ |
| Contact player | ❌ | ✅ (via platform) | ✅ (direct + bulk) |
| Private notes | ❌ | ✅ | ✅ |
| API access | ❌ | ❌ | ✅ |
| Dedicated support | ❌ | Email | Email + Phone |
| Custom integrations | ❌ | ❌ | ✅ |

**Annual Plans**: 20% discount → $287.88/yr (Basic), $767.88/yr (Pro)

### Academy Plans (Phase 2)

| Feature | Starter ($49.99/mo) | Growth ($149.99/mo) | Pro ($299.99/mo) |
|---|---|---|---|
| Player accounts | Up to 15 | Up to 30 | Up to 60 |
| Bulk video upload | ✅ | ✅ | ✅ |
| Team dashboard | ✅ | ✅ | ✅ |
| Squad analytics | Basic | Advanced | Advanced + comparison |
| Coach annotations | ❌ | ✅ | ✅ |
| Parent portal | ❌ | ❌ | ✅ |
| White-label reports | ❌ | ❌ | ✅ |
| API access | ❌ | ❌ | ✅ |

---

## 2. Pricing Justification

### Competitive Price Positioning

```
Price Point Spectrum (Monthly):

$0        $10        $50        $100       $200       $500+
│          │          │           │          │          │
│  Free    │ Player   │ Scout     │ Scout    │ Academy  │ Wyscout
│  Tier    │ Pro      │ Basic     │ Pro      │ Plans    │ InStat
│          │          │           │          │          │ (Pro)
│◄──────── ScoutLens ─────────►│           │          │
│                                │           │          │
│          Affordable            │ High Value │ Enterprise
│          Youth Focus           │ Professional│         │
```

### Price Anchoring

- **Wyscout** (professional scouting): $500+/mo — we're 6–10x cheaper
- **Hudl** (video hosting, no AI): $100–200/mo for teams — we add AI analysis
- **Private soccer academy showcase**: $200–500/event — we're recurring and cheaper
- **Youth football camp**: $200–1000/week — a Pro subscription costs less than one day of camp

### Why Players Will Pay

1. **$9.99/mo is less than one private training session** ($30–60)
2. **Unlimited exposure to scouts** vs paying $200+ for a single showcase event
3. **Objective performance data** parents can share with coaches and academies
4. **Emotional value**: "My kid could be discovered" — powerful motivation

### Why Scouts Will Pay

1. **Time savings**: 10 hours/week watching video → 2 hours reviewing AI highlights
2. **Geographic reach**: Discover talent anywhere, not just local matches
3. **Data-driven**: Standardized metrics across all players
4. **$79.99/mo is a rounding error** in a professional scouting budget

---

## 3. Unit Economics

### Player Pro (Primary Revenue Driver)

```
Monthly Revenue per Player Pro:          $9.99
- Payment processing (Stripe 2.9%+30¢): -$0.59
- AI processing cost (~3 videos/mo):     -$0.60
- Cloud hosting (allocated):             -$0.30
- Email/notification costs:              -$0.05
= Gross Margin per user:                 $8.45 (84.6%)

Average retention:       12 months
LTV (Lifetime Value):   $101.40
CAC target:             < $5 (organic/social)
LTV:CAC ratio:          > 20:1 ✅
```

### Scout Pro

```
Monthly Revenue per Scout Pro:           $79.99
- Payment processing (Stripe):           -$2.62
- Cloud hosting (search, CDN):           -$1.50
- Email notifications:                   -$0.50
= Gross Margin per user:                 $75.37 (94.2%)

Average retention:       18 months (higher stickiness)
LTV (Lifetime Value):    $1,356.66
CAC target:              < $100 (outreach)
LTV:CAC ratio:           > 13:1 ✅
```

---

## 4. Revenue Projections

### Conservative Scenario

| Metric | Month 3 | Month 6 | Month 12 | Month 18 |
|---|---|---|---|---|
| **Registered Players** | 500 | 2,000 | 8,000 | 20,000 |
| Conversion to Pro (%) | 3% | 5% | 7% | 8% |
| **Paying Players** | 15 | 100 | 560 | 1,600 |
| Player MRR | $150 | $999 | $5,594 | $15,984 |
| | | | | |
| **Registered Scouts** | 20 | 80 | 300 | 600 |
| Conversion to Paid (%) | 10% | 15% | 20% | 25% |
| **Paying Scouts** | 2 | 12 | 60 | 150 |
| Scout MRR | $160 | $720 | $3,600 | $9,000 |
| | | | | |
| **Academy Plans** | — | — | 5 | 20 |
| Academy MRR | $0 | $0 | $750 | $3,000 |
| | | | | |
| **Total MRR** | **$310** | **$1,719** | **$9,944** | **$27,984** |
| **Total ARR** | **$3,720** | **$20,628** | **$119,328** | **$335,808** |

### Optimistic Scenario (with viral growth)

| Metric | Month 6 | Month 12 | Month 18 |
|---|---|---|---|
| Total MRR | $4,000 | $25,000 | $75,000 |
| Total ARR | $48,000 | $300,000 | $900,000 |

---

## 5. Cost Structure

### Fixed Monthly Costs

| Category | Month 1–3 | Month 4–6 | Month 7–12 |
|---|---|---|---|
| Cloud infrastructure | $175 | $500 | $1,000 |
| Domain + SSL | $5 | $5 | $5 |
| Email service (Resend) | $0 (free tier) | $20 | $40 |
| Error tracking (Sentry) | $0 (free tier) | $26 | $26 |
| Monitoring | $0 | $20 | $50 |
| **Total Fixed** | **$180** | **$571** | **$1,121** |

### Variable Costs (per unit)

| Cost | Per What | Amount |
|---|---|---|
| GPU processing | Per video (45 min) | $0.15–0.30 |
| S3 storage | Per GB/month | $0.023 |
| S3 data transfer | Per GB out | $0.09 |
| CloudFront CDN | Per GB | $0.085 |
| Stripe transaction fee | Per payment | 2.9% + $0.30 |
| Email (Resend) | Per email | $0.001 |

### Break-Even Analysis

```
Monthly Fixed Costs:                ~$500 (early stage)
Average Gross Margin per User:      ~$15 (blended player + scout)
Break-Even Users:                   ~34 paying users
Target Break-Even:                  Month 5–6
```

---

## 6. Conversion Funnel Strategy

### Free → Paid Conversion Levers

```
AWARENESS
│  Landing page visit
│  (Target: 10,000 visits/month by month 6)
│
▼  Conversion: 15%
REGISTRATION (Free)
│  1,500 new registrations/month
│
▼  Conversion: 60%
ACTIVATION (Upload first video)
│  900 first videos uploaded
│
▼  Conversion: 80%
ENGAGEMENT (View analysis results)
│  720 users view AI analysis
│
▼  Conversion: 10–15%
MONETIZATION (Upgrade to Pro)
│  72–108 new paying users/month
│
▼  Retention: 85%/month
REVENUE
│  Growing paid user base
```

### Key Conversion Tactics

| Tactic | Where | Expected Lift |
|---|---|---|
| **Free analysis teaser** | Results page | Show 3 stats free, blur the rest with "Upgrade to see all" overlay |
| **Scout view counter** | Dashboard | "3 scouts viewed your profile this week" — creates urgency |
| **Highlight preview** | Results page | Show 1 highlight free, lock remaining behind Pro |
| **Upgrade prompt on action** | Throughout | "Save this search" → "Available on Pro" |
| **Score comparison** | Dashboard | "You scored higher than 65% of strikers your age" — gamification |
| **Monthly usage reminder** | Email | "You have 0 uploads remaining this month. Upgrade for 5 more." |
| **Annual discount** | Settings / Upgrade page | 20% discount for annual commitment |

### Churn Reduction Tactics

| Tactic | Target | Method |
|---|---|---|
| **Win-back email** | Users who cancelled | "We've added X new feature. Come back for 50% off first month" |
| **Progress tracking** | Active players | "Your score improved 12% over 3 months" — shows value |
| **Engagement hooks** | Low-usage users | Weekly email: "3 new scouts match your profile" |
| **Seasonal campaigns** | All users | "Pre-season special: 30% off Pro for the season" |
| **Feature gating (gentle)** | Free users | Gradually show what Pro unlocks through usage |

---

## 7. Payment Implementation (Phase 2)

### Technology: Stripe

```
Implementation phases:
1. Stripe Checkout (hosted) — fastest to implement
2. Stripe Elements (embedded) — better UX, Phase 2.5
3. Stripe Billing (subscriptions) — automated invoicing

Checkout flow:
1. User clicks "Upgrade to Pro"
2. Redirect to Stripe Checkout (hosted page)
3. User enters payment details
4. Stripe webhook → Backend updates user plan
5. User redirected back to app with Pro access
```

### Stripe Webhook Events

| Event | Action |
|---|---|
| `checkout.session.completed` | Activate Pro plan |
| `customer.subscription.updated` | Update plan tier |
| `customer.subscription.deleted` | Downgrade to free |
| `invoice.payment_failed` | Notify user, retry |
| `invoice.payment_succeeded` | Renew subscription |

### MVP Approach (Pre-Stripe)

For the first 50 paying users, use **manual onboarding**:

1. User expresses interest in Pro via in-app button
2. System logs the request → admin notified
3. Admin manually sends Stripe Payment Link
4. On payment confirmation, admin upgrades user in database
5. This validates demand before building full billing

---

## 8. Future Revenue Streams (Phase 2–3)

### Marketplace Commission (Phase 2)

When scouts contact players, charge a connection fee:

```
Scout contacts player → Platform facilitates introduction
Scout pays: $5 per contact (deducted from scout balance)
Platform keeps: 100% (acquisition cost already paid via subscription)
```

### Sponsored Showcases (Phase 2)

Partner with academies and camps to run virtual showcases:

```
Academy pays: $500–2000 for virtual showcase event
Platform provides: Dedicated page, curated player list, live ranking
Revenue share: 80% ScoutLens, 20% academy referral bonus
```

### Data Licensing (Phase 3)

Anonymized, aggregated talent data sold to:
- Football federations (development insights)
- Sports analytics companies
- Academic researchers
- Media outlets

```
Pricing: $1,000–10,000/mo per data partner
Data: Aggregated trends only — never individual PII
```

### White-Label Solution (Phase 3)

License ScoutLens technology to:
- National football associations
- Large academy networks
- Sports scholarship platforms

```
Pricing: $10,000–50,000/yr per license
Includes: Deployment, customization, support
```

---

## 9. Investor Metrics (Fundraising Readiness)

### Key Metrics to Track for Seed Round

| Metric | Target for Seed | Why It Matters |
|---|---|---|
| **MRR** | $5,000–10,000 | Revenue traction |
| **MRR Growth Rate** | > 20% month-over-month | Growth velocity |
| **User Registrations** | 5,000+ players, 200+ scouts | Market demand proof |
| **Activation Rate** | > 50% (upload first video) | Product-market fit |
| **Free → Paid Conversion** | > 5% | Monetization proof |
| **Monthly Churn** | < 8% | Retention / value |
| **NPS** | > 30 | User satisfaction |
| **Video Processing Cost** | < $0.30/video | Unit economics |
| **AI Accuracy** | > 70% on key metrics | Tech differentiation |

### Fundraising Timeline

| Milestone | When | Funding Event |
|---|---|---|
| MVP Complete | Week 12 | — |
| Beta Launch (50 users) | Week 13 | — |
| 500+ users, first revenue | Month 4–5 | **Pre-seed: €150K–300K** |
| $5K MRR, 2,000+ users | Month 8–10 | **Seed: €500K–1M** |
| $25K MRR, 10,000+ users | Month 14–18 | **Series A: €2–5M** |

### Pre-Seed Raise Plan

```
Raise: €200K
Use of Funds:
  - 3 engineers × 6 months salary:  €120K (60%)
  - Cloud infrastructure:            €20K  (10%)
  - Marketing / user acquisition:    €30K  (15%)
  - Legal / compliance:              €15K  (7.5%)
  - Misc / buffer:                   €15K  (7.5%)

Equity offered: 10–15%
Valuation target: €1.3–2M (pre-money)
Runway: 8–10 months
```
