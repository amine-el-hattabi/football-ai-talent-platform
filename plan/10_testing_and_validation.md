# 10 — Testing & Validation

## Testing Strategy Overview

```
┌──────────────────────────────────────────────────────────┐
│                  TESTING PYRAMID                          │
│                                                          │
│                      ┌────┐                              │
│                     /  E2E  \        10% of tests        │
│                    / (Cypress) \     ~15 scenarios        │
│                   /──────────────\                        │
│                  /  Integration    \   30% of tests       │
│                 / (API + DB tests)  \  ~60 tests          │
│                /──────────────────────\                   │
│               /     Unit Tests         \  60% of tests    │
│              / (Functions, Services,    \ ~150 tests      │
│             /   Utils, Components)       \                │
│            /──────────────────────────────\               │
│                                                          │
│            + AI Pipeline Validation (separate)           │
│            + Performance Benchmarks                       │
│            + Security Testing                             │
└──────────────────────────────────────────────────────────┘
```

---

## 1. Unit Tests

### Backend Unit Tests (Vitest)

| Module | Tests | Coverage Target |
|---|---|---|
| `auth.service.ts` | Registration, login, token refresh, password reset | 90% |
| `player.service.ts` | Profile CRUD, photo upload, completion calc | 85% |
| `video.service.ts` | Upload init, status transitions, quota check | 85% |
| `analysis.service.ts` | Results storage, score update, player sync | 85% |
| `scout.service.ts` | Search query builder, filter validation | 80% |
| `notification.service.ts` | Create, mark read, unread count | 80% |
| `shortlist.service.ts` | CRUD, player add/remove, CSV export | 80% |
| Middleware (auth, role, rate limit) | Auth verification, role check, rate limiting | 90% |
| Validators (Zod schemas) | All input validation schemas | 95% |
| Utils (errors, helpers) | Custom error classes, helper functions | 90% |

#### Example Test: Auth Service

```typescript
// src/services/__tests__/auth.service.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from '../auth.service';
import { prisma } from '../../lib/prisma';

describe('AuthService', () => {
  describe('register', () => {
    it('should create a new player user', async () => {
      const result = await AuthService.register({
        email: 'test@example.com',
        password: 'SecurePass123!',
        role: 'PLAYER',
        fullName: 'Test Player',
        dateOfBirth: '2010-05-15',
      });

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.role).toBe('PLAYER');
      expect(result.user.isVerified).toBe(false);
    });

    it('should reject duplicate email', async () => {
      // First registration
      await AuthService.register({ ... });
      
      // Second registration with same email
      await expect(AuthService.register({ ... }))
        .rejects.toThrow('Email already registered');
    });

    it('should require guardian email for minors', async () => {
      await expect(AuthService.register({
        email: 'minor@example.com',
        password: 'SecurePass123!',
        role: 'PLAYER',
        fullName: 'Minor Player',
        dateOfBirth: '2014-05-15', // Under 16
        // Missing guardianEmail
      })).rejects.toThrow('Guardian email required');
    });

    it('should hash password before storing', async () => {
      const result = await AuthService.register({ ... });
      const user = await prisma.user.findUnique({ where: { id: result.user.id } });
      
      expect(user.passwordHash).not.toBe('SecurePass123!');
      expect(user.passwordHash).toMatch(/^\$2[aby]?\$/);
    });
  });

  describe('login', () => {
    it('should return tokens for valid credentials', async () => { ... });
    it('should reject invalid password', async () => { ... });
    it('should reject unverified accounts', async () => { ... });
    it('should update lastLoginAt', async () => { ... });
  });
});
```

### Frontend Unit Tests (Vitest + React Testing Library)

| Component | Tests | Coverage Target |
|---|---|---|
| `ScoreCard` | Renders score, label, trend correctly | 95% |
| `RadarChart` | Renders 4 axes, handles null data | 80% |
| `PlayerCard` | Renders all fields, click handlers | 85% |
| `UploadZone` | File validation, drag events, error states | 90% |
| `FilterChips` | Toggle, multi-select, clear all | 85% |
| `NotificationBell` | Badge count, dropdown toggle | 85% |
| Auth hooks | Login, logout, token refresh logic | 90% |
| API client | Request building, error handling | 85% |
| Validation schemas | All form validations | 95% |

---

## 2. Integration Tests

### API Integration Tests (Vitest + Supertest)

Test complete request → response cycles against a real test database.

```typescript
// src/routes/__tests__/video.integration.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { app } from '../../server';
import { setupTestDB, teardownTestDB, createTestUser } from '../helpers';

describe('POST /api/v1/videos/upload/init', () => {
  let authToken: string;
  let playerId: string;

  beforeAll(async () => {
    await setupTestDB();
    const { token, user } = await createTestUser('PLAYER');
    authToken = token;
    playerId = user.id;
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  it('should initialize video upload for authenticated player', async () => {
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fileName: 'match.mp4',
        fileSize: 500000000,
        mimeType: 'video/mp4',
        matchDate: '2026-03-20',
        jerseyNumber: 9,
        matchHalf: 'FULL',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.videoId).toBeDefined();
    expect(response.body.data.uploadUrl).toContain('s3');
  });

  it('should reject upload without jersey number', async () => {
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fileName: 'match.mp4',
        fileSize: 500000000,
        mimeType: 'video/mp4',
        matchDate: '2026-03-20',
        matchHalf: 'FULL',
      });

    expect(response.status).toBe(400);
    expect(response.body.error.details[0].field).toBe('jerseyNumber');
  });

  it('should reject file over 2GB', async () => {
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fileName: 'match.mp4',
        fileSize: 3000000000, // 3GB
        mimeType: 'video/mp4',
        matchDate: '2026-03-20',
        jerseyNumber: 9,
        matchHalf: 'FULL',
      });

    expect(response.status).toBe(413);
  });

  it('should enforce free tier upload quota', async () => {
    // First upload (should succeed)
    await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ ... });

    // Second upload in same month (should fail on free tier)
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ ... });

    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe('UPLOAD_QUOTA_EXCEEDED');
  });

  it('should reject unauthenticated requests', async () => {
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .send({ ... });

    expect(response.status).toBe(401);
  });

  it('should reject scout role from uploading', async () => {
    const { token } = await createTestUser('SCOUT');
    const response = await supertest(app)
      .post('/api/v1/videos/upload/init')
      .set('Authorization', `Bearer ${token}`)
      .send({ ... });

    expect(response.status).toBe(403);
  });
});
```

### Integration Test Coverage

| Flow | Tests |
|---|---|
| Registration → Email Verification → Login | 8 tests |
| Profile Creation → Update → Photo Upload | 6 tests |
| Video Upload → Queue → Status Check | 10 tests |
| Analysis Complete → Results → Score Update | 8 tests |
| Scout Search with Filters | 12 tests |
| Shortlist CRUD Operations | 8 tests |
| Notification Create → Read → Mark All Read | 6 tests |
| Admin Stats → User Management | 5 tests |
| **Total** | **~63 tests** |

---

## 3. End-to-End Tests (Cypress)

### Critical User Journeys

```typescript
// cypress/e2e/player-onboarding.cy.ts
describe('Player Onboarding', () => {
  it('should complete full registration and profile setup', () => {
    cy.visit('/register');
    
    // Step 1: Registration
    cy.get('[data-testid="role-player"]').click();
    cy.get('[data-testid="email-input"]').type('test@example.com');
    cy.get('[data-testid="password-input"]').type('SecurePass123!');
    cy.get('[data-testid="fullname-input"]').type('Test Player');
    cy.get('[data-testid="dob-input"]').type('2010-05-15');
    cy.get('[data-testid="register-button"]').click();
    
    // Verify redirect or success message
    cy.url().should('include', '/verify-email');
    
    // Simulate email verification (test bypass)
    cy.verifyEmail('test@example.com');
    
    // Step 2: Login
    cy.visit('/login');
    cy.get('[data-testid="email-input"]').type('test@example.com');
    cy.get('[data-testid="password-input"]').type('SecurePass123!');
    cy.get('[data-testid="login-button"]').click();
    
    // Step 3: Profile wizard
    cy.url().should('include', '/profile/setup');
    cy.get('[data-testid="position-select"]').select('ST');
    cy.get('[data-testid="foot-select"]').select('RIGHT');
    cy.get('[data-testid="next-button"]').click();
    
    // Step 4: Dashboard
    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="empty-state"]').should('be.visible');
    cy.get('[data-testid="upload-cta"]').should('be.visible');
  });
});
```

### E2E Test Scenarios

| # | Scenario | Priority |
|---|---|---|
| 1 | Player registration → profile setup → dashboard | P0 |
| 2 | Player login → video upload → see queued status | P0 |
| 3 | Player views analysis results (pre-seeded data) | P0 |
| 4 | Scout registration → search players → view profile | P0 |
| 5 | Scout adds player to shortlist | P0 |
| 6 | Player receives notification when scout views profile | P1 |
| 7 | Scout saves search → sees saved searches list | P1 |
| 8 | Password reset flow | P1 |
| 9 | Profile edit and photo upload | P1 |
| 10 | Scout exports shortlist as CSV | P1 |
| 11 | Free tier upload limit enforcement | P1 |
| 12 | Admin dashboard views and actions | P1 |
| 13 | Mobile responsive flow (player registration + upload) | P1 |
| 14 | Error state: invalid video format upload | P2 |
| 15 | Error state: analysis failure and retry | P2 |

---

## 4. AI Pipeline Validation

### Ground Truth Dataset

Create a **validation set of 10 manually annotated videos**:

| Video # | Duration | Quality | Events (Manual Count) |
|---|---|---|---|
| V1 | 45 min | 1080p, fixed cam | 4 shots, 1 goal, 15 sprints |
| V2 | 45 min | 720p, fixed cam | 2 shots, 0 goals, 10 sprints |
| V3 | 30 min | 1080p, slight movement | 3 shots, 1 goal, 12 sprints |
| V4 | 90 min (full match) | 1080p | 6 shots, 2 goals, 28 sprints |
| V5 | 45 min | 720p, evening lighting | 1 shot, 0 goals, 8 sprints |
| V6–V10 | Various | Various | Various |

### Metrics Tracked

| Metric | Measurement | MVP Target | Method |
|---|---|---|---|
| Person Detection Precision | True positives / All detections | > 85% | Sample 100 frames, count manually |
| Ball Detection Precision | True positives / All detections | > 65% | Sample 100 frames, count manually |
| Ball Detection Recall | Detected / Ball visible frames | > 50% | Sample 200 frames |
| Player Tracking Consistency | Correct ID / Total frames tracked | > 70% | Track target player, verify in 50 clips |
| Shot Detection Recall | Detected / Actual shots | > 60% | Compare to manual count |
| Shot Detection Precision | Correct shots / Detected shots | > 50% | Review all detections |
| Goal Detection Recall | Detected / Actual goals | > 70% | Compare to manual count |
| Distance Accuracy | Estimated vs GPS (where available) | ±30% | Compare to wearable data (3 test matches) |
| Processing Time | Wall clock time | < 20 min (45-min video) | Time each test video |

### Validation Test Script

```python
# ai_pipeline/tests/test_accuracy.py
import pytest
import json
from pathlib import Path

# Ground truth data
GROUND_TRUTH = {
    'V1': {
        'video_path': 'test_data/V1.mp4',
        'duration_min': 45,
        'shots': 4,
        'goals': 1,
        'jersey_number': 7,
    },
    # ... more entries
}

class TestPipelineAccuracy:
    @pytest.fixture(scope='class')
    def pipeline_results(self):
        """Run pipeline on all test videos and cache results."""
        results = {}
        for video_id, truth in GROUND_TRUTH.items():
            result = run_pipeline(truth['video_path'], truth['jersey_number'])
            results[video_id] = result
        return results
    
    def test_shot_detection_recall(self, pipeline_results):
        """Shot detection recall must be > 60%."""
        total_actual = 0
        total_detected = 0
        
        for video_id, truth in GROUND_TRUTH.items():
            result = pipeline_results[video_id]
            actual_shots = truth['shots']
            detected_shots = result['metrics']['shots_detected']
            
            total_actual += actual_shots
            total_detected += min(detected_shots, actual_shots)  # Cap to actual
        
        recall = total_detected / total_actual if total_actual > 0 else 0
        assert recall >= 0.60, f"Shot recall {recall:.2%} below 60% target"
    
    def test_goal_detection_recall(self, pipeline_results):
        """Goal detection recall must be > 70%."""
        total_actual = 0
        total_detected = 0
        
        for video_id, truth in GROUND_TRUTH.items():
            result = pipeline_results[video_id]
            total_actual += truth['goals']
            total_detected += min(
                result['metrics']['goals_detected'], 
                truth['goals']
            )
        
        recall = total_detected / total_actual if total_actual > 0 else 0
        assert recall >= 0.70, f"Goal recall {recall:.2%} below 70% target"
    
    def test_processing_time(self, pipeline_results):
        """45-min video must process in < 20 minutes."""
        for video_id, truth in GROUND_TRUTH.items():
            result = pipeline_results[video_id]
            processing_min = result['processing_time_seconds'] / 60
            video_min = truth['duration_min']
            
            if video_min <= 45:
                assert processing_min <= 20, \
                    f"{video_id}: Took {processing_min:.1f}min (target: <20min)"
    
    def test_talent_score_range(self, pipeline_results):
        """All talent scores must be in valid range 0-100."""
        for video_id in GROUND_TRUTH:
            score = pipeline_results[video_id]['talent_score']['total_score']
            assert 0 <= score <= 100, f"{video_id}: Score {score} out of range"
```

---

## 5. Performance Testing

### Load Test Plan (k6)

```javascript
// load-tests/api-load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 20 },   // Ramp up to 20 users
    { duration: '3m', target: 50 },   // Hold at 50 users
    { duration: '1m', target: 100 },  // Peak at 100 users
    { duration: '1m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'],  // 95% of requests < 200ms
    http_req_failed: ['rate<0.01'],    // Less than 1% failure rate
  },
};

export default function () {
  // Simulate scout search
  const searchRes = http.get(
    `${BASE_URL}/api/v1/scouts/discover?positions=ST,CF&ageMin=14&ageMax=16&scoreMin=50`,
    { headers: { Authorization: `Bearer ${SCOUT_TOKEN}` } }
  );
  check(searchRes, {
    'search status 200': (r) => r.status === 200,
    'search response time < 200ms': (r) => r.timings.duration < 200,
    'search has results': (r) => JSON.parse(r.body).data.length > 0,
  });

  sleep(1);

  // Simulate player profile view
  const profileRes = http.get(
    `${BASE_URL}/api/v1/players/${SAMPLE_PLAYER_ID}`,
    { headers: { Authorization: `Bearer ${SCOUT_TOKEN}` } }
  );
  check(profileRes, {
    'profile status 200': (r) => r.status === 200,
    'profile response time < 150ms': (r) => r.timings.duration < 150,
  });

  sleep(2);
}
```

### Performance Targets

| Endpoint | p50 | p95 | p99 |
|---|---|---|---|
| `GET /players/me` | < 50ms | < 100ms | < 200ms |
| `GET /scouts/discover` (with filters) | < 100ms | < 200ms | < 500ms |
| `GET /players/:id` (public profile) | < 80ms | < 150ms | < 300ms |
| `GET /analyses/:id` | < 60ms | < 120ms | < 250ms |
| `POST /auth/login` | < 100ms | < 200ms | < 400ms |
| `POST /videos/upload/init` | < 150ms | < 300ms | < 500ms |
| Video upload (1GB) | < 3 min | < 5 min | < 8 min |
| AI pipeline (45-min video) | < 15 min | < 20 min | < 30 min |

### Concurrent Upload Test

```
Scenario: 10 users uploading 500MB videos simultaneously
Target: All uploads complete within 10 minutes
Target: No upload failures
Target: Backend API remains responsive (< 300ms p95)
```

---

## 6. Security Testing

### OWASP Top 10 Checklist

| # | Vulnerability | Test | Status |
|---|---|---|---|
| A01 | Broken Access Control | Test accessing other users' profiles, videos, analyses | ☐ |
| A02 | Cryptographic Failures | Verify password hashing, JWT signing, TLS | ☐ |
| A03 | Injection | SQL injection on search, XSS on profile bio, command injection | ☐ |
| A04 | Insecure Design | Rate limiting, quota enforcement, role checks | ☐ |
| A05 | Security Misconfiguration | CORS, headers (Helmet.js), error messages | ☐ |
| A06 | Vulnerable Components | npm audit, pip audit, dependency scanning | ☐ |
| A07 | Auth Failures | Brute force, token replay, session fixation | ☐ |
| A08 | Data Integrity Failures | Verify JWT signature validation, input validation | ☐ |
| A09 | Logging Failures | Verify auth events logged, suspicious activity alerts | ☐ |
| A10 | SSRF | Verify no user-controlled URLs are fetched server-side | ☐ |

### Specific Security Tests

```typescript
describe('Security Tests', () => {
  it('should not allow player A to view player B\'s private data', async () => {
    const { token: tokenA } = await createTestUser('PLAYER');
    const { token: tokenB, playerId: playerBId } = await createTestUser('PLAYER');
    
    // Player A tries to update Player B's profile
    const res = await supertest(app)
      .put(`/api/v1/players/${playerBId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ bio: 'Hacked!' });
    
    expect(res.status).toBe(403);
  });

  it('should not expose password hash in any response', async () => {
    const { token } = await createTestUser('PLAYER');
    const res = await supertest(app)
      .get('/api/v1/players/me')
      .set('Authorization', `Bearer ${token}`);
    
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(JSON.stringify(res.body)).not.toContain('password');
  });

  it('should sanitize HTML in profile bio', async () => {
    const { token } = await createTestUser('PLAYER');
    const res = await supertest(app)
      .put('/api/v1/players/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ bio: '<script>alert("xss")</script>Great player' });
    
    expect(res.body.data.bio).not.toContain('<script>');
  });
});
```

---

## 7. CI/CD Test Pipeline

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [develop, main]
  push:
    branches: [develop, main]

jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck

  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run test:unit -- --coverage
      - uses: codecov/codecov-action@v3

  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: scoutlens_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports: ['5432:5432']
      redis:
        image: redis:7
        ports: ['6379:6379']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npm run test:integration

  ai-pipeline-tests:
    runs-on: ubuntu-latest  # CPU-only (no GPU in CI)
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install -r ai_pipeline/requirements.txt
      - run: pytest ai_pipeline/tests/ -v --ignore=tests/test_accuracy.py
        # Note: accuracy tests run separately on GPU

  e2e-tests:
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/develop'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run build
      - run: npx cypress run
```

---

## Test Data Management

### Test Database Seeding

| Data | Quantity | Purpose |
|---|---|---|
| Players | 50 | Search + filter testing |
| Scouts | 10 | Auth + feature testing |
| Videos | 30 | Status lifecycle testing |
| Analyses (completed) | 25 | Results display testing |
| Analyses (failed) | 5 | Error state testing |
| Notifications | 100 | Pagination + marking read |
| Shortlists | 15 | CRUD testing |

### Test Video Files

| File | Size | Purpose |
|---|---|---|
| `valid_45min_1080p.mp4` | 1.2GB | Happy path testing |
| `valid_5min_720p.mp4` | 100MB | Minimum duration test |
| `short_2min.mp4` | 40MB | Duration validation test |
| `low_res_480p.mp4` | 80MB | Resolution validation test |
| `corrupt_file.mp4` | 10MB | Error handling test |
| `not_a_video.txt` | 1KB | Format validation test |
| `oversized_3gb.mp4` | 3GB | Size validation test |
