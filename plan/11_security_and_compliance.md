# 11 — Security & Compliance

## Overview

ScoutLens processes personal data of **minors** (U12–U18 football players). This makes security and privacy compliance not just a best practice but a **legal requirement** and a **trust imperative**.

---

## 1. Data Classification

| Data Category | Examples | Sensitivity | Storage |
|---|---|---|---|
| **Authentication** | Email, password hash, JWT tokens | High | PostgreSQL (encrypted at rest) |
| **PII (Adult)** | Scout name, organization, phone | Medium | PostgreSQL |
| **PII (Minor)** | Player name, DOB, city, photo | **Critical** | PostgreSQL (encrypted), S3 (private) |
| **Video Content** | Match footage containing minors | **Critical** | S3 (private, pre-signed access only) |
| **AI Analysis** | Metrics, scores, heatmaps | Low | PostgreSQL, S3 |
| **Usage Data** | Page views, actions, timestamps | Low | Application logs |
| **Payment Data** | Credit cards (Phase 2) | **Critical** | Stripe only (never stored locally) |

---

## 2. GDPR Compliance

### Applicability
ScoutLens operates in the EU (France, then UK) and processes data of EU residents, including minors. **GDPR compliance is mandatory from day one.**

### Legal Basis for Processing

| Data Processing Activity | Legal Basis (GDPR Art. 6) | Notes |
|---|---|---|
| Account creation | Consent (Art. 6(1)(a)) | Explicit opt-in at registration |
| Player profile (minors) | Consent of parent/guardian (Art. 8) | Guardian consent required for < 16 |
| Video upload and analysis | Consent + Legitimate interest (Art. 6(1)(f)) | Core service delivery |
| Scout viewing player data | Legitimate interest | Player consented to discoverability |
| Email notifications | Consent | Opt-in at registration, toggleable |
| Marketing emails | Consent | Separate opt-in, not pre-checked |
| Analytics (anonymized) | Legitimate interest | No PII in aggregated analytics |

### Data Subject Rights Implementation

| Right | Endpoint | Implementation |
|---|---|---|
| **Right of Access** (Art. 15) | `GET /api/v1/settings/my-data` | Export all personal data as JSON |
| **Right to Rectification** (Art. 16) | `PUT /api/v1/players/me` | Edit profile data |
| **Right to Erasure** (Art. 17) | `DELETE /api/v1/settings/delete-account` | Cascade delete (see below) |
| **Right to Restriction** (Art. 18) | Support ticket → Admin action | Deactivate account, retain data |
| **Right to Portability** (Art. 20) | `GET /api/v1/settings/export-data` | Download as JSON/CSV |
| **Right to Object** (Art. 21) | Settings toggle | Opt-out of scout visibility |

### Account Deletion Cascade

When a player requests account deletion:

```
1. Deactivate user account immediately
2. Remove from all scout shortlists
3. Remove from scout search results
4. Delete profile photo from S3
5. Delete all video files from S3
6. Delete all highlight clips from S3
7. Delete all heatmap images from S3
8. Delete all analysis records
9. Delete all video records
10. Delete player profile
11. Delete notifications
12. Anonymize profile view records (keep for analytics, remove PII)
13. After 30-day grace period: permanently delete user record
14. Log deletion event for audit trail
```

### Data Retention Policy

| Data Type | Active Retention | After Account Deletion | Justification |
|---|---|---|---|
| User account | While active | 30-day grace → permanent delete | Recovery window |
| Player profile | While active | Immediate delete | PII of minor |
| Videos (raw) | 12 months after upload | Immediate delete from S3 | Storage costs + privacy |
| Videos (analyzed) | Indefinite (while active) | Immediate delete | Part of profile |
| Analysis results | Indefinite (while active) | Immediate delete | Part of profile |
| Highlights | Indefinite (while active) | Immediate delete | Part of profile |
| Notifications | 90 days | Immediate delete | Not needed long-term |
| Usage logs | 12 months | Anonymize at account deletion | Debugging + analytics |
| Authentication logs | 24 months | Anonymize at account deletion | Security audit |
| Billing records (Phase 2) | 7 years | Retain (legal requirement) | Tax/accounting |

---

## 3. Children's Data Protection

### GDPR Article 8 (Children's Consent)

- Age of digital consent in France: **15 years**
- Age of digital consent in UK: **13 years** (UK GDPR)
- We adopt **16 years** as the universal threshold for parental consent

### Implementation

```
Registration Flow (Player under 16):
1. Player enters date of birth
2. System detects age < 16
3. Form shows additional fields:
   - Guardian full name
   - Guardian email address
   - Consent checkbox: "I confirm I am the parent/legal guardian 
     and consent to this account being created"
4. Guardian receives confirmation email with:
   - What data is collected
   - How it will be used
   - How to withdraw consent
   - Link to confirm consent
5. Account remains in `pending_consent` state until confirmed
6. If not confirmed within 7 days, account and data are deleted
```

### Additional Protections for Minors

| Protection | Implementation |
|---|---|
| No direct messaging from scouts | Contacts go through guardian email |
| Limited profile data exposed | No DOB shown (only age), no address, city-level only |
| Photo is optional | Clear messaging that photo is not required |
| No social features | No comments, likes, or public interactions |
| Data minimization | Collect only what's needed for the service |
| Guardian dashboard (Phase 2) | Parent can view what scouts see, manage settings |

---

## 4. Authentication Security

### Password Policy

```typescript
const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecialChar: false,  // Reduce friction for MVP
};

// Hashing: bcrypt with 12 rounds
const BCRYPT_ROUNDS = 12;
```

### JWT Configuration

```typescript
const JWT_CONFIG = {
  accessToken: {
    secret: process.env.JWT_ACCESS_SECRET,  // Min 256-bit
    expiresIn: '1h',                         // Short-lived
    algorithm: 'HS256',
  },
  refreshToken: {
    secret: process.env.JWT_REFRESH_SECRET,
    expiresIn: '30d',
    algorithm: 'HS256',
  },
};
```

### Security Headers (Helmet.js)

```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
      fontSrc: ["'self'", 'fonts.gstatic.com'],
      imgSrc: ["'self'", 'cdn.scoutlens.com', 's3.amazonaws.com'],
      mediaSrc: ["'self'", 'cdn.scoutlens.com'],
      connectSrc: ["'self'", 'api.scoutlens.com'],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true,
}));
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';

// Auth endpoints: strict limiting
const authLimiter = rateLimit({
  store: new RedisStore({ client: redisClient }),
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                     // 5 attempts
  message: { error: { code: 'RATE_LIMIT', message: 'Too many attempts' } },
  standardHeaders: true,
  legacyHeaders: false,
});

// API endpoints: general limiting
const apiLimiter = rateLimit({
  store: new RedisStore({ client: redisClient }),
  windowMs: 60 * 1000,       // 1 minute
  max: 100,                   // 100 requests
  keyGenerator: (req) => req.user?.id || req.ip,
});
```

### Brute Force Protection

| Trigger | Action | Duration |
|---|---|---|
| 5 failed logins | Lock account | 15 minutes |
| 10 failed logins | Lock account + alert admin | 1 hour |
| 20 failed logins | Lock account + require password reset | Until reset |

---

## 5. Infrastructure Security

### AWS Security Configuration

#### VPC Architecture

```
┌─────────────────────────────────────────────────┐
│ VPC: 10.0.0.0/16                                │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ Public Subnet (10.0.1.0/24)              │   │
│  │ - ALB (Load Balancer)                    │   │
│  │ - NAT Gateway                            │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ Private Subnet (10.0.2.0/24)             │   │
│  │ - ECS Tasks (API servers)                │   │
│  │ - EC2 AI Workers                         │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ Data Subnet (10.0.3.0/24)               │   │
│  │ - RDS PostgreSQL                         │   │
│  │ - ElastiCache Redis                      │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  Security Groups:                                │
│  - ALB SG: Allow 80, 443 from 0.0.0.0/0        │
│  - API SG: Allow 4000 from ALB SG only          │
│  - DB SG: Allow 5432 from API SG only           │
│  - Redis SG: Allow 6379 from API + Worker SG    │
│  - Worker SG: Allow outbound to S3, API          │
└─────────────────────────────────────────────────┘
```

#### S3 Bucket Security

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyPublicAccess",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::scoutlens-raw-videos/*",
      "Condition": {
        "StringNotEquals": {
          "aws:sourceVpc": "vpc-xxxxxxxx"
        }
      }
    }
  ]
}
```

- **All buckets are private** — no public access
- **Pre-signed URLs** for upload and download (expire in 1 hour)
- **Server-side encryption** (SSE-S3) enabled on all buckets
- **Versioning** enabled for data recovery
- **Access logging** enabled for audit

#### IAM Policies

| Role | Permissions | Principle of Least Privilege |
|---|---|---|
| API Service Role | S3 (read/write specific buckets), SQS, SES | No admin access |
| AI Worker Role | S3 (read raw, write processed), SQS consumer | No database direct access |
| CI/CD Role | ECR push, ECS deploy, S3 deploy | No RDS access |
| Admin Role | Full access (break-glass) | MFA required, CloudTrail logged |

---

## 6. Application Security

### Input Validation

All user inputs are validated using **Zod schemas** on both frontend and backend:

```typescript
// Shared validation schemas
export const PlayerProfileSchema = z.object({
  fullName: z.string().min(2).max(100).regex(/^[a-zA-ZÀ-ÿ\s'-]+$/),
  dateOfBirth: z.string().datetime(),
  nationality: z.string().min(2).max(50),
  city: z.string().min(2).max(100),
  height: z.number().int().min(100).max(220).optional(),
  weight: z.number().int().min(25).max(150).optional(),
  bio: z.string().max(500).optional()
    .transform(val => val ? sanitizeHtml(val) : val),  // Strip HTML
});
```

### SQL Injection Prevention

- **Prisma ORM** parameterizes all queries by default
- No raw SQL queries in application code
- Prisma validates all inputs before query construction

### XSS Prevention

- **React** auto-escapes all rendered content
- No `dangerouslySetInnerHTML` usage
- HTML sanitization on bio/description fields (server-side)
- CSP headers prevent inline scripts

### CORS Configuration

```typescript
app.use(cors({
  origin: [
    'https://scoutlens.com',
    'https://www.scoutlens.com',
    process.env.NODE_ENV === 'development' && 'http://localhost:3000',
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

---

## 7. Video Content Security

### Upload Security

| Check | Implementation |
|---|---|
| File type validation | Check MIME type + magic bytes (not just extension) |
| File size limit | 2GB max, enforced client + server |
| Virus scanning | ClamAV scan before processing (Phase 2) |
| Content moderation | AWS Rekognition moderation labels (Phase 2) |
| Duplicate detection | SHA-256 hash comparison |
| Rate limiting | Max 10 uploads/hour per user |

### Access Control

- Raw videos: **Player owner only** (pre-signed URL, 1-hour expiry)
- Highlight clips: **Player owner + scouts** (via API with auth check)
- Heatmaps: **Player owner + scouts** (via CDN with signed URL)
- No video is ever publicly accessible without authentication

---

## 8. Monitoring & Incident Response

### Security Monitoring

| Event | Alert | Response |
|---|---|---|
| 10+ failed login attempts from same IP | Slack alert | Auto-block IP for 1 hour |
| Successful login from new country | Email to user | User can review in settings |
| Admin account login | Slack alert | Verify with admin |
| S3 bucket policy change | CloudTrail → SNS → Slack | Immediate investigation |
| Database accessed from unexpected IP | CloudWatch alarm | Rotate credentials |
| Unusual API traffic spike (> 5x normal) | CloudWatch alarm | DDoS investigation |
| Dependency vulnerability (Critical) | GitHub Dependabot alert | Patch within 24 hours |

### Incident Response Plan

```
SEVERITY LEVELS:

P1 (Critical): Data breach, production down, security compromise
  → Response time: 15 minutes
  → Notify: All team members + legal advisor
  → Actions: Isolate, contain, investigate, notify affected users (GDPR 72h rule)

P2 (High): Partial outage, data integrity issue, auth bypass
  → Response time: 1 hour
  → Notify: Tech lead + affected service owner
  → Actions: Fix or rollback, post-mortem within 24h

P3 (Medium): Performance degradation, non-critical bug, failed job backlog
  → Response time: 4 hours
  → Notify: On-call engineer
  → Actions: Investigate, fix in next deploy

P4 (Low): UI bug, non-security log anomaly
  → Response time: Next business day
  → Notify: Relevant engineer via ticket
```

### GDPR Breach Notification

If a data breach occurs involving personal data:

1. **Within 72 hours**: Notify the relevant Data Protection Authority (CNIL in France)
2. **If high risk to individuals**: Notify affected data subjects directly
3. **Document**: Record all breaches in internal breach register
4. **Post-mortem**: Full incident review with preventive measures

---

## 9. Compliance Checklist (Pre-Launch)

### GDPR

- [ ] Privacy Policy published (clear, accessible language)
- [ ] Cookie consent banner implemented
- [ ] Data processing records documented (Art. 30)
- [ ] Data subject rights endpoints working
- [ ] Guardian consent flow for minors working
- [ ] Data retention policies configured
- [ ] Data Processing Agreement (DPA) with AWS in place
- [ ] DPIA (Data Protection Impact Assessment) completed for video processing
- [ ] DPO (Data Protection Officer) designated or documented why not required

### Technical Security

- [ ] All communication over TLS 1.3
- [ ] Passwords hashed with bcrypt (12 rounds)
- [ ] JWT tokens properly signed and validated
- [ ] Rate limiting active on all endpoints
- [ ] CORS configured for production domains only
- [ ] S3 buckets private with no public access
- [ ] Encryption at rest enabled (RDS, S3)
- [ ] Security headers configured (Helmet.js)
- [ ] Dependency vulnerabilities scanned (npm audit, pip audit)
- [ ] Secrets stored in AWS Secrets Manager (not in code)
- [ ] API keys rotated from development values

### Operational Security

- [ ] GitHub branch protections enabled
- [ ] Code review required for all merges to main
- [ ] CI/CD pipeline includes security checks
- [ ] CloudTrail logging enabled
- [ ] CloudWatch alarms configured
- [ ] Incident response plan documented
- [ ] Team security awareness briefing completed
