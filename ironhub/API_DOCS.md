# IronHub API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

---

## Authentication

### POST /auth/register
Register a new user.

**Body:**
```json
{
  "email":     "user@example.com",
  "password":  "SecurePass123!",
  "role":      "member",
  "firstName": "Alex",
  "lastName":  "Rivera",
  "phone":     "+1 555 000 0000"
}
```

**Response 201:**
```json
{
  "success": true,
  "token":   "<jwt>",
  "user":    { "id": "uuid", "email": "...", "role": "member" }
}
```

---

### POST /auth/login
Login with email + password.

**Body:**
```json
{ "email": "user@example.com", "password": "SecurePass123!" }
```

**Response 200:**
```json
{
  "success": true,
  "token":   "<jwt>",
  "user":    { "id": "uuid", "email": "...", "role": "member", "profile": { ... } }
}
```

---

### GET /auth/me 🔒
Returns the currently authenticated user.

---

## Members

### GET /members 🔒 `[admin]`
Returns all members with their active membership, trainer, and monthly session count.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id":                 "uuid",
      "first_name":         "Alex",
      "last_name":          "Rivera",
      "email":              "alex@example.com",
      "plan_name":          "Elite",
      "membership_status":  "active",
      "trainer_name":       "Sam K.",
      "sessions_this_month": 12
    }
  ]
}
```

---

### GET /members/me 🔒 `[member]`
Returns the profile of the currently logged-in member.

---

### GET /members/:id 🔒
Returns a single member with full membership details.

---

### PUT /members/:id 🔒
Update member profile.

**Body:**
```json
{
  "firstName":       "Alex",
  "lastName":        "Rivera",
  "phone":           "+1 555 111 2222",
  "address":         "123 Main St",
  "emergencyContact":"Jane Rivera +1 555 333 4444"
}
```

---

### DELETE /members/:id 🔒 `[admin]`
Permanently removes a member and their user account.

---

### POST /members/:id/renew 🔒 `[admin]`
Renew or create a new membership for a member.

**Body:**
```json
{
  "planId":    "uuid-of-plan",
  "trainerId": "uuid-of-trainer"
}
```

---

## Trainers

### GET /trainers 🔒
Returns all trainers with client count and schedule days.

---

### GET /trainers/me 🔒 `[trainer]`
Returns the profile of the logged-in trainer.

---

### GET /trainers/:id 🔒
Returns full trainer detail including schedule and active clients.

---

### PUT /trainers/:id 🔒 `[admin, trainer]`
Update trainer profile.

**Body:**
```json
{
  "firstName": "Sam",
  "lastName":  "Khan",
  "phone":     "+1 555 999 0000",
  "specialty": "Strength & HIIT",
  "bio":       "10 years experience..."
}
```

---

### POST /trainers/:id/schedule 🔒 `[admin, trainer]`
Replace the trainer's full weekly schedule.

**Body:**
```json
{
  "schedule": [
    { "dayOfWeek": "Mon", "startTime": "09:00", "endTime": "17:00" },
    { "dayOfWeek": "Wed", "startTime": "09:00", "endTime": "17:00" }
  ]
}
```

---

## Workouts

### GET /workouts/member/:memberId 🔒
Returns all workout plans (with days and exercises) for a member.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id":         "uuid",
      "name":       "Strength Builder",
      "goal":       "Muscle Gain",
      "difficulty": "intermediate",
      "weeks":      8,
      "is_active":  true,
      "days": [
        {
          "day_of_week": "Mon",
          "focus":       "Chest & Triceps",
          "exercises": [
            { "name": "Bench Press", "sets": 4, "reps": "8", "rest_seconds": 90 }
          ]
        }
      ]
    }
  ]
}
```

---

### POST /workouts 🔒 `[trainer, admin]`
Create a new workout plan and assign it to a member.

**Body:**
```json
{
  "memberId":   "uuid",
  "name":       "Strength Builder",
  "goal":       "Muscle Gain",
  "difficulty": "intermediate",
  "weeks":      8,
  "days": [
    {
      "dayOfWeek": "Mon",
      "focus":     "Chest & Triceps",
      "exercises": [
        { "name": "Bench Press", "sets": 4, "reps": "8", "restSeconds": 90 }
      ]
    }
  ]
}
```

---

### DELETE /workouts/:id 🔒 `[trainer, admin]`
Delete a workout plan (cascades to days + exercises).

---

### GET /workouts/progress/:memberId 🔒
Returns up to 30 most recent progress log entries.

---

### POST /workouts/progress 🔒
Log a progress entry.

**Body:**
```json
{
  "memberId":    "uuid",
  "weightKg":    80.5,
  "bodyFatPct":  18.2,
  "notes":       "Feeling stronger this week"
}
```

---

## Attendance

### POST /attendance/checkin 🔒
Check a member in for the day (prevents duplicate on same day).

**Body:**
```json
{ "memberId": "uuid" }
```

---

### PUT /attendance/checkout/:id 🔒
Record check-out time for an attendance session.

---

### GET /attendance/today 🔒 `[admin]`
Returns all check-ins for today with member names.

---

### GET /attendance/stats/:memberId 🔒
Returns monthly session counts for the past 6 months + current month total.

**Response:**
```json
{
  "success": true,
  "data": {
    "monthly": [
      { "month": "2025-10-01T00:00:00.000Z", "sessions": 18 }
    ],
    "thisMonth": 12
  }
}
```

---

### GET /attendance/member/:memberId?from=YYYY-MM-DD&to=YYYY-MM-DD 🔒
Full attendance history for a member with optional date range filter.

---

## Payments

### GET /payments 🔒 `[admin]`
Returns all payments. Filter by status: `?status=overdue`

---

### GET /payments/summary 🔒 `[admin]`
Returns this month's payment totals by status.

**Response:**
```json
{
  "success": true,
  "data": {
    "collected":     1800.00,
    "pending":        360.00,
    "overdue":        120.00,
    "paid_count":        15,
    "pending_count":      3,
    "overdue_count":      1
  }
}
```

---

### GET /payments/member/:memberId 🔒
Returns all payment history for a specific member.

---

### PUT /payments/:id/pay 🔒 `[admin]`
Mark a payment as paid.

**Body:**
```json
{ "method": "card" }
```

---

### POST /payments/remind/:id 🔒 `[admin]`
Send a payment reminder (logs the action; hook into email/SMS in production).

---

## Error Responses

All errors follow this shape:
```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

| Status | Meaning               |
|--------|-----------------------|
| 400    | Bad request / validation |
| 401    | Not authenticated     |
| 403    | Forbidden (wrong role)|
| 404    | Resource not found    |
| 409    | Conflict (duplicate)  |
| 500    | Server error          |

---

## Membership Plans (seed data)

| Name  | Price  | Duration | Sessions/mo |
|-------|--------|----------|-------------|
| Basic | $60    | 30 days  | 8           |
| Pro   | $90    | 30 days  | 16          |
| Elite | $120   | 30 days  | 30          |
