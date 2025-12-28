# Habit Tracker Application – Technical Specification

## 1. Overview

This application is a discipline-focused habit tracker that evaluates habits objectively, tracks streaks based on strict rules, and supports scheduled reminders and rewards.

The system is designed with:

- Clear habit evaluation rules
- Timezone-correct scheduling
- Cron-based notifications
- Server-side authority for streaks and scoring

---

## 2. Tech Stack

### Frontend

- React Native (Expo)
- TypeScript

### Backend

- Node.js
- Express.js
- TypeScript
- Clerk (Authentication)
- PostgreSQL (Neon)
- Drizzle ORM (migrations + schema)
- node-cron (scheduled jobs)
- Expo Push Notifications

### Hosting

- Backend: Render
- Database: Neon

---

## 3. Core Concepts

### 3.1 Habits

- Recurring activities tracked daily, weekly, or monthly
- Evaluated every day they are applicable
- Affect streaks and daily evaluation

### 3.2 One-time Goals

- Deadline-based goals
- Tracked independently
- Do NOT affect streaks or daily evaluation

---

## 4. Habit Configuration

### Frequency Types

- `daily`
- `weekly`
- `custom_week_days`
- `monthly`

### Measurement System

- Each habit has a **base unit**
- All values are stored in base units internally
- User-facing units may be converted to base units

Examples:

- Water → base unit: ml
- Workout → base unit: minutes

User-defined conversions (e.g., glass → ml) are stored explicitly.

---

## 5. Reminder System

- Reminders are optional per habit
- Multiple reminders per day allowed
- All reminders are timezone-aware
- Backend cron jobs trigger notifications
- Mobile app does not handle scheduling logic

---

## 6. Evaluation Logic (FINAL)

### 6.1 Habit-level Evaluation

Each habit is evaluated independently.

completion_percentage = (logged_value / target_value) × 100

Rules:

- Completion ≥ 85% → Habit PASSED
- Completion < 85% → Habit FAILED
- Failed habit contributes 0 marks

No partial marks.

---

### 6.2 Day-level Evaluation

Let:

- `total_habits` = number of active habits for the day
- `passed_habits` = number of habits passed

Rules:

- If total_habits ≥ 10:
  - Passed_habits / total_habits ≥ 90%
- If total_habits < 10:
  - Passed_habits / total_habits ≥ 80%

Only if these conditions are met:

- The day is marked as PASSED
- The streak is incremented

---

## 7. Streak Logic

- Streak increments only on PASSED days
- Any failed day resets the current streak
- Longest streak is tracked
- Streak logic ignores marks and uses habit pass count only

---

## 8. Rewards System

- Rewards are tied to streak milestones (e.g., 7, 14, 21 days)
- Each reward has:
  - Streak day number
  - Image
  - Description
- Minimum gap between rewards must be ≥ first reward milestone
- Rewards can be claimed only once

---

## 9. Database Schema (PostgreSQL)

### users

- id (uuid, pk)
- email
- timezone
- created_at

### habits

- id (uuid, pk)
- user_id (fk)
- name
- description
- base_unit
- target_value
- max_marks
- is_active
- created_at

### habit_units

- id (uuid, pk)
- habit_id (fk)
- unit_name
- conversion_to_base

### habit_schedule

- id (uuid, pk)
- habit_id (fk)
- frequency_type
- times_required
- week_days (int[])

### habit_reminders

- id (uuid, pk)
- habit_id (fk)
- reminder_time
- is_active

### daily_habit_logs

- id (uuid, pk)
- habit_id (fk)
- log_date
- logged_value
- created_at

### daily_evaluations

- id (uuid, pk)
- user_id (fk)
- evaluation_date
- total_habits
- passed_habits
- day_passed
- created_at

### streaks

- user_id (pk)
- current_streak
- longest_streak
- last_passed_date
- updated_at

### rewards

- id (uuid, pk)
- user_id (fk)
- streak_day
- image_url
- description

### reward_claims

- id (uuid, pk)
- reward_id (fk)
- claimed_at

### one_time_goals

- id (uuid, pk)
- user_id (fk)
- title
- description
- target_value
- unit
- deadline_date
- completed_at
- created_at

---

## 10. API Routes

### Auth

- POST `/auth/sync-user`

### User

- GET `/users/me`
- PATCH `/users/me`

### Habits

- POST `/habits`
- GET `/habits`
- GET `/habits/:habitId`
- PATCH `/habits/:habitId`
- DELETE `/habits/:habitId`

### Schedule

- POST `/habits/:habitId/schedule`
- PATCH `/habits/:habitId/schedule`
- GET `/habits/:habitId/schedule`

### Units

- POST `/habits/:habitId/units`
- GET `/habits/:habitId/units`
- DELETE `/habits/:unitId`

### Reminders

- POST `/habits/:habitId/reminders`
- GET `/habits/:habitId/reminders`
- PATCH `/habits/:reminderId`
- DELETE `/habits/:reminderId`

### Logs

- POST `/habits/:habitId/logs`
- GET `/logs?date=YYYY-MM-DD`

### Evaluation

- POST `/evaluations/run`
- GET `/evaluations?date=YYYY-MM-DD`

### Streaks

- GET `/streaks`

### Rewards

- POST `/rewards`
- GET `/rewards`
- DELETE `/rewards/:rewardId`
- POST `/rewards/:rewardId/claim`
- GET `/rewards/claims`

### One-time Goals

- POST `/goals`
- GET `/goals`
- PATCH `/goals/:goalId`
- DELETE `/goals/:goalId`

### Notifications

- POST `/notifications/register-token`
- POST `/notifications/send`

### Health

- GET `/health`

---

## 11. Backend Folder Structure

src/
├── app.ts
├── server.ts
├── routes/
├── middleware/
│ └── clerkAuth.ts
├── db/
│ ├── schema/
│ ├── migrations/
│ └── index.ts
├── services/
├── cron/
│ └── reminders.cron.ts
└── utils/

---

## 12. Cron Job Responsibilities

- Runs every minute (or configurable interval)
- Matches reminder time + user timezone
- Sends Expo push notifications
- Runs daily evaluation job at user-local end-of-day

---

## 13. Key Design Rules

- Frontend never calculates streaks or evaluation
- Backend is the single source of truth
- Timezone is mandatory for all users
- No partial marks
- No client-side scheduling
- All evaluations are immutable once saved

---

## 14. Development Order (Recommended)

1. Backend setup (Express + TS)
2. Drizzle schema & migrations
3. Clerk authentication integration
4. Habit CRUD
5. Logging & evaluation engine
6. Cron & notifications
7. Rewards & streaks
8. Frontend development

---

## 15. Why This Application Is Needed

- Prevents streak inflation
- Enforces consistency over partial effort
- Handles time-based logic correctly
- Encourages disciplined habit formation
- Separates motivation from manipulation
