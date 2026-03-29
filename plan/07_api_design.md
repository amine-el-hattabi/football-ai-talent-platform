# 07 — API Design

## Overview

RESTful JSON API served over HTTPS. All endpoints are versioned under `/api/v1/`. Authentication uses JWT Bearer tokens.

### Base URL
- **Development**: `http://localhost:4000/api/v1`
- **Staging**: `https://api.staging.scoutlens.com/api/v1`
- **Production**: `https://api.scoutlens.com/api/v1`

### Common Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
Accept: application/json
```

### Standard Response Format

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 147,
    "totalPages": 8
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Jersey number is required",
    "details": [
      { "field": "jerseyNumber", "message": "Required" }
    ]
  }
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|---|---|---|
| 200 | OK | Successful GET, PUT, PATCH |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation error, malformed request |
| 401 | Unauthorized | Missing or invalid JWT |
| 403 | Forbidden | Valid JWT but insufficient role |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource (e.g., email exists) |
| 413 | Payload Too Large | File too large |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected error |

---

## API Endpoint Reference

### 1. Authentication

#### POST `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "player@example.com",
  "password": "SecurePass123!",
  "role": "PLAYER",
  "fullName": "Ahmed Benali",
  "dateOfBirth": "2010-05-15",
  "guardianEmail": "parent@example.com"  // Required if under 16
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "player@example.com",
    "role": "PLAYER",
    "isVerified": false,
    "message": "Verification email sent"
  }
}
```

**Validations:**
- Email: valid format, unique
- Password: min 8 chars, 1 uppercase, 1 number
- Role: `PLAYER` or `SCOUT`
- DOB: if age < 16, `guardianEmail` is required
- Rate limit: 5 registrations per IP per hour

---

#### POST `/auth/login`

**Request Body:**
```json
{
  "email": "player@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "expiresIn": 3600,
    "user": {
      "id": "uuid",
      "email": "player@example.com",
      "role": "PLAYER",
      "isVerified": true
    }
  }
}
```

---

#### POST `/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbG..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "expiresIn": 3600
  }
}
```

---

#### POST `/auth/forgot-password`

**Request Body:**
```json
{
  "email": "player@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "If the email exists, a reset link has been sent"
  }
}
```

---

#### POST `/auth/reset-password`

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePass456!"
}
```

---

#### GET `/auth/verify-email?token=<token>`

**Response (200):** Redirects to frontend with success/error query param.

---

### 2. Player Profile

#### GET `/players/me`

Get the authenticated player's profile.

**Auth:** Required (PLAYER)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "fullName": "Ahmed Benali",
    "dateOfBirth": "2010-05-15",
    "age": 15,
    "nationality": "French",
    "city": "Paris",
    "height": 175,
    "weight": 68,
    "preferredFoot": "RIGHT",
    "primaryPosition": "ST",
    "secondaryPosition": null,
    "currentClub": "FC Paris Academy",
    "yearsExperience": 6,
    "bio": "Passionate striker with pace and clinical finishing.",
    "photoUrl": "https://cdn.scoutlens.com/photos/uuid.jpg",
    "latestTalentScore": 72,
    "profileCompletion": 85,
    "totalProfileViews": 24,
    "createdAt": "2026-01-15T10:00:00Z"
  }
}
```

---

#### PUT `/players/me`

Update player profile.

**Auth:** Required (PLAYER)

**Request Body (partial update):**
```json
{
  "height": 176,
  "weight": 69,
  "bio": "Updated bio text",
  "currentClub": "New Club Name"
}
```

**Response (200):** Updated profile object.

---

#### POST `/players/me/photo`

Upload profile photo.

**Auth:** Required (PLAYER)

**Request:** `multipart/form-data` with `photo` field (JPEG/PNG, max 5MB)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "photoUrl": "https://cdn.scoutlens.com/photos/uuid.jpg"
  }
}
```

---

#### GET `/players/:id`

Get a player's public profile (for scouts).

**Auth:** Required (SCOUT or ADMIN)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "fullName": "Ahmed Benali",
    "age": 15,
    "nationality": "French",
    "city": "Paris",
    "height": 175,
    "weight": 68,
    "preferredFoot": "RIGHT",
    "primaryPosition": "ST",
    "currentClub": "FC Paris Academy",
    "bio": "...",
    "photoUrl": "...",
    "latestTalentScore": 72,
    "analyses": [
      {
        "id": "uuid",
        "talentScore": 72,
        "matchDate": "2026-03-20",
        "highlightClips": [ ... ],
        "heatmapUrl": "..."
      }
    ],
    "scoreTrend": [68, 71, 72]
  }
}
```

**Side Effect:** Creates a `ProfileView` record and notifies the player.

---

### 3. Video Management

#### POST `/videos/upload/init`

Initialize a resumable upload session.

**Auth:** Required (PLAYER)

**Request Body:**
```json
{
  "fileName": "match_vs_lyon.mp4",
  "fileSize": 1073741824,
  "mimeType": "video/mp4",
  "matchDate": "2026-03-20",
  "jerseyNumber": 9,
  "opponent": "FC Lyon U16",
  "competition": "Ile-de-France League",
  "matchHalf": "FULL"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "videoId": "uuid",
    "uploadUrl": "https://scoutlens-raw-videos.s3.amazonaws.com/...",
    "uploadMethod": "PUT",
    "headers": {
      "Content-Type": "video/mp4",
      "x-amz-meta-video-id": "uuid"
    },
    "expiresIn": 3600
  }
}
```

**Validations:**
- File size ≤ 2GB
- MIME type in allowed list
- Free tier: check upload quota (1/month)
- Duplicate detection: check if file hash exists

---

#### POST `/videos/:id/complete`

Notify backend that upload to S3 is complete.

**Auth:** Required (PLAYER)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "videoId": "uuid",
    "status": "QUEUED",
    "estimatedProcessingMinutes": 20,
    "queuePosition": 3
  }
}
```

**Side Effect:** Enqueues analysis job in BullMQ.

---

#### GET `/videos`

List the authenticated player's videos.

**Auth:** Required (PLAYER)

**Query Params:** `page`, `perPage`, `status`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "matchDate": "2026-03-20",
      "opponent": "FC Lyon U16",
      "jerseyNumber": 9,
      "status": "ANALYZED",
      "durationSeconds": 2700,
      "talentScore": 72,
      "createdAt": "2026-03-20T18:00:00Z"
    }
  ],
  "meta": { "page": 1, "perPage": 20, "total": 5 }
}
```

---

#### GET `/videos/:id`

Get video details including analysis status.

**Auth:** Required (owner PLAYER or SCOUT/ADMIN)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "ANALYZED",
    "matchDate": "2026-03-20",
    "opponent": "FC Lyon U16",
    "jerseyNumber": 9,
    "competition": "Ile-de-France League",
    "matchHalf": "FULL",
    "durationSeconds": 2700,
    "analysis": {
      "id": "uuid",
      "status": "COMPLETED",
      "talentScore": 72,
      "subScores": { ... },
      "metrics": { ... },
      "highlightClips": [ ... ],
      "heatmapUrl": "...",
      "events": [ ... ],
      "processedAt": "2026-03-20T18:45:00Z"
    }
  }
}
```

---

#### DELETE `/videos/:id`

Delete a video and its analysis.

**Auth:** Required (owner PLAYER or ADMIN)

**Response (204):** No content.

**Side Effect:** Schedules S3 file deletion.

---

### 4. Analysis Results

#### GET `/analyses/:id`

Get full analysis results.

**Auth:** Required (owner PLAYER or SCOUT/ADMIN)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "videoId": "uuid",
    "status": "COMPLETED",
    "analysisVersion": "1.0.0",
    "framesProcessed": 13500,
    "processingTimeSeconds": 850,
    "metrics": {
      "totalDistanceMeters": 4200,
      "sprintCount": 12,
      "ballPossessionPct": 8.5,
      "shotsDetected": 3,
      "goalsDetected": 1,
      "passesAttempted": 22,
      "successfulPasses": 15,
      "topSpeedKmh": 28.5,
      "activeTimePct": 72.3
    },
    "talentScore": 72,
    "subScores": {
      "activityScore": 68,
      "ballInvolvementScore": 78,
      "offensiveScore": 74,
      "consistencyScore": 65,
      "label": "Advanced",
      "ageGroup": "U16",
      "position": "ST"
    },
    "highlightClips": [
      {
        "type": "goal",
        "timestampStart": 1245,
        "timestampEnd": 1253,
        "url": "https://cdn.scoutlens.com/highlights/uuid/clip_0.mp4",
        "confidence": 0.82
      }
    ],
    "heatmapUrl": "https://cdn.scoutlens.com/heatmaps/uuid.png",
    "events": [
      {
        "type": "shot",
        "timestamp": 1245,
        "confidence": 0.75
      },
      {
        "type": "goal",
        "timestamp": 1248,
        "confidence": 0.82
      }
    ],
    "completedAt": "2026-03-20T18:45:00Z"
  }
}
```

---

#### GET `/players/me/analyses`

Get a player's analysis history.

**Auth:** Required (PLAYER)

**Query Params:** `page`, `perPage`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "videoId": "uuid",
      "matchDate": "2026-03-20",
      "talentScore": 72,
      "subScores": { ... },
      "completedAt": "2026-03-20T18:45:00Z"
    }
  ],
  "meta": { "page": 1, "total": 5 }
}
```

---

### 5. Scout Discovery

#### GET `/scouts/discover`

Search for players with filters.

**Auth:** Required (SCOUT)

**Query Params:**

| Param | Type | Default | Example |
|---|---|---|---|
| `positions` | String (comma-sep) | all | `ST,CF,RW` |
| `ageMin` | Int | 10 | `14` |
| `ageMax` | Int | 18 | `16` |
| `scoreMin` | Float | 0 | `50` |
| `scoreMax` | Float | 100 | `100` |
| `location` | String | — | `Paris` |
| `country` | String | — | `France` |
| `foot` | String | — | `RIGHT` |
| `heightMin` | Int | — | `170` |
| `heightMax` | Int | — | `190` |
| `sortBy` | String | `talentScore` | `talentScore`, `recent`, `views` |
| `sortOrder` | String | `desc` | `asc`, `desc` |
| `page` | Int | 1 | `2` |
| `perPage` | Int | 20 | `10` |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "fullName": "Ahmed Benali",
      "age": 15,
      "city": "Paris",
      "nationality": "French",
      "primaryPosition": "ST",
      "preferredFoot": "RIGHT",
      "height": 175,
      "latestTalentScore": 72,
      "photoUrl": "...",
      "lastAnalyzedAt": "2026-03-20T18:45:00Z",
      "totalAnalyses": 5,
      "goalsTotal": 7
    }
  ],
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 47,
    "totalPages": 3
  }
}
```

---

### 6. Shortlists

#### GET `/scouts/shortlists`

List scout's shortlists.

**Auth:** Required (SCOUT)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "U16 Strikers - Paris",
      "playerCount": 8,
      "createdAt": "2026-03-15T10:00:00Z"
    }
  ]
}
```

---

#### POST `/scouts/shortlists`

Create a new shortlist.

**Request Body:**
```json
{
  "name": "U16 Strikers - Paris"
}
```

**Response (201):** Created shortlist object.

---

#### POST `/scouts/shortlists/:id/players`

Add a player to a shortlist.

**Request Body:**
```json
{
  "playerId": "uuid",
  "notes": "Great pace and finishing. Watch his movement off the ball."
}
```

**Response (201):** Returns the ShortlistPlayer entry.

**Side Effect:** Notifies the player (if Pro).

---

#### DELETE `/scouts/shortlists/:shortlistId/players/:playerId`

Remove a player from a shortlist.

**Response (204):** No content.

---

#### GET `/scouts/shortlists/:id/export`

Export shortlist as CSV.

**Auth:** Required (SCOUT)

**Response (200):** `Content-Type: text/csv`

```csv
Name,Age,Position,City,Talent Score,Club,Last Analyzed
Ahmed Benali,15,ST,Paris,72,FC Paris Academy,2026-03-20
Lucas Martin,14,RW,Lyon,74,OL Academy,2026-03-18
```

---

### 7. Saved Searches

#### POST `/scouts/saved-searches`

**Request Body:**
```json
{
  "name": "Promising Strikers Near Paris",
  "filters": {
    "positions": ["ST", "CF"],
    "ageMin": 14,
    "ageMax": 16,
    "scoreMin": 50,
    "location": "Paris"
  },
  "emailDigest": true
}
```

---

#### GET `/scouts/saved-searches`

List saved searches.

---

#### DELETE `/scouts/saved-searches/:id`

Delete a saved search.

---

### 8. Notifications

#### GET `/notifications`

Get user's notifications.

**Auth:** Required

**Query Params:** `page`, `perPage`, `unreadOnly` (boolean)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "type": "ANALYSIS_COMPLETE",
      "title": "Analysis Complete",
      "message": "Your match analysis is ready! Score: 72",
      "data": { "videoId": "uuid", "analysisId": "uuid" },
      "isRead": false,
      "createdAt": "2026-03-20T18:45:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "total": 15,
    "unreadCount": 3
  }
}
```

---

#### PATCH `/notifications/:id/read`

Mark a notification as read.

**Response (200):** Updated notification.

---

#### PATCH `/notifications/read-all`

Mark all notifications as read.

**Response (200):**
```json
{
  "success": true,
  "data": { "markedCount": 3 }
}
```

---

### 9. Internal API (AI Worker → Backend)

These endpoints are called by the AI processing worker, not by end users. Authenticated via internal API key, not JWT.

#### POST `/internal/analysis/:videoId/start`

**Headers:** `X-Internal-API-Key: <key>`

**Response (200):** Confirms video status updated to PROCESSING.

---

#### POST `/internal/analysis/:videoId/complete`

**Headers:** `X-Internal-API-Key: <key>`

**Request Body:**
```json
{
  "framesProcessed": 13500,
  "processingTimeSeconds": 850,
  "metrics": { ... },
  "talentScore": 72,
  "subScores": { ... },
  "highlightClips": [ ... ],
  "heatmapUrl": "...",
  "events": [ ... ]
}
```

**Side Effects:**
- Creates/updates Analysis record
- Updates Video status to ANALYZED
- Updates PlayerProfile.latestTalentScore
- Creates notification for player
- Sends email to player

---

#### POST `/internal/analysis/:videoId/fail`

**Headers:** `X-Internal-API-Key: <key>`

**Request Body:**
```json
{
  "errorMessage": "Ball detection confidence below threshold",
  "retryable": true
}
```

---

### 10. Admin API

#### GET `/admin/stats`

**Auth:** Required (ADMIN)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 5500,
      "players": 5000,
      "scouts": 480,
      "admins": 20,
      "newToday": 35,
      "newThisWeek": 200
    },
    "videos": {
      "total": 5000,
      "analyzed": 4500,
      "processing": 12,
      "queued": 5,
      "failed": 45,
      "uploadedToday": 22
    },
    "pipeline": {
      "avgProcessingTimeMin": 14.5,
      "queueLength": 5,
      "failureRatePct": 2.1,
      "videosProcessedToday": 18
    }
  }
}
```

---

#### GET `/admin/users`

List all users with filters.

**Query Params:** `role`, `isActive`, `search`, `page`, `perPage`

---

#### PATCH `/admin/users/:id/suspend`

Suspend a user account.

---

#### POST `/admin/videos/:id/requeue`

Re-queue a failed video for analysis.

---

## Rate Limiting

| Endpoint Group | Limit | Window |
|---|---|---|
| `/auth/login` | 5 requests | 15 minutes |
| `/auth/register` | 5 requests | 1 hour |
| `/auth/forgot-password` | 3 requests | 1 hour |
| `/videos/upload/*` | 10 requests | 1 hour |
| `/scouts/discover` | 60 requests | 1 minute |
| All other endpoints | 100 requests | 1 minute |

Implementation: `express-rate-limit` with Redis backing store.

---

## API Versioning Strategy

- Current version: `v1`
- Version is in URL path: `/api/v1/...`
- When `v2` launches, `v1` supported for 6 months
- Deprecation communicated via `Sunset` and `Deprecation` headers
