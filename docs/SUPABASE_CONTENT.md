# Supabase content schema (admin data)

The admin dashboard and course pages read live data from Supabase. This
covers the schema setup and how the pieces map to the UI.

---

## 1. Run the content migration

Supabase Dashboard → **SQL** → New query → paste and run:
[`supabase/migrations/20260712090000_content.sql`](../supabase/migrations/20260712090000_content.sql)

(Requires the profiles migrations to have been run first.)

This creates:

| Object | Purpose |
| --- | --- |
| `categories` | Course taxonomy (seeded with the five UI categories) |
| `courses` | Courses with status (`draft`/`published`), instructor, thumbnail, denormalized `enrollment_count` |
| `enrollments` | Learner ↔ course with `progress` (0–100); trigger keeps `courses.enrollment_count` in sync |
| `activity_events` | Learner activity stream (feeds active-learner stats + engagement heatmap) |
| `is_staff()` | Role helper used by RLS and RPCs |
| `admin_dashboard_stats()` | Staff-only aggregate: user counts, active learners, completion rate |
| `admin_engagement_heatmap()` | Staff-only weekday × 2-hour activity buckets (last 28 days, normalized 0–100, UTC) |

RLS summary: learners see published courses and their own enrollments/activity;
staff (`admin`/`superadmin`) see and manage everything.

## 1b. Run the curriculum/management migration

Then run:
[`supabase/migrations/20260712110000_curriculum_management.sql`](../supabase/migrations/20260712110000_curriculum_management.sql)

This adds:

| Object | Purpose |
| --- | --- |
| `modules`, `lessons` | Course curriculum written by the course builder (quiz questions stored as JSONB) |
| `courses` pricing/publish columns | Pricing type, price, discounts, visibility and enrollment settings |
| `purchases` | Revenue analytics source (written by the future checkout flow) |
| `quiz_attempts` | Avg. quiz score analytics (written by the future learner quiz flow) |
| `audit_logs` | Anomalous-activity feed; a trigger logs profile role changes automatically |
| `profiles.department`, `profiles.flagged` | User-management fields (default `General` / `false`) |
| `course-thumbnails` storage bucket | Public bucket for builder thumbnail uploads (staff-only writes) |
| `admin_managed_users()`, `admin_user_management_stats()` | User management table + stat cards |
| `admin_staff_list()` | Active administrators with last-activity |
| `admin_analytics_summary(range_days)`, `admin_engagement_trend(range_days)` | Analytics page aggregates |

## 2. Optional: seed demo courses (development only)

Run [`supabase/seed.sql`](../supabase/seed.sql) in the SQL editor to get demo
courses so the dashboard and catalog aren't empty. Enrollments and activity
events are not seeded — they accumulate from real app usage.

## 3. How the admin UI maps to data

| UI | Source |
| --- | --- |
| Dashboard stats (desktop + mobile) | `admin_dashboard_stats()` via `src/lib/admin/dashboard-server.ts` |
| Recent course uploads | `courses` (3 newest) |
| Engagement heatmap | `admin_engagement_heatmap()` (all zeros until learner activity is recorded) |
| Courses page (list, filters, pagination) | `courses` + `categories` fetched server-side; filtering stays client-side |
| Publish / Unpublish / Delete | Direct `courses` updates from the browser client (staff RLS) |
| Course builder Publish / Save as Draft | `saveCourseToSupabase` writes `courses` + `modules` + `lessons` (+ thumbnail upload) |
| User management (stats, table, insights) | `admin_managed_users()` + `admin_user_management_stats()`; filters/pagination client-side |
| Admin management (active administrators) | `admin_staff_list()` |
| Certificates page (templates, stats, create/edit/delete) | `certificate_templates` + `issued_certificates` via `admin_certificate_templates()` (migration `20260712130000_certificates.sql`) |
| Admin profile page (identity, health gauge, stats, departments, activity log) | `profiles` + `admin_profile_overview()` + `audit_logs` (migration `20260712150000_profile_settings.sql`) |
| Settings: profile tab | `profiles` (new `job_title`/`phone`/`location`/`bio` columns); avatar via Cloudinary |
| Settings: system + security preferences | `app_settings` key/value store (`organization`, `notifications`, `security_policies`) |
| Settings: password change | Supabase Auth (verifies current password, then updates) |
| Analytics (summary, trend, top courses, revenue, logs) | `admin_analytics_summary()`, `admin_engagement_trend()`, `courses`, `audit_logs`; range tabs refetch from the browser |
| Quick links, platform health, AI cards | Static UI / display-only (no live infra source yet) |
| Invite admin/learner, bulk CSV, permission matrix (role capabilities), security audit | Wired — invites need `SUPABASE_SERVICE_ROLE_KEY` |

## 4. Feeding the activity data

`activity_events` powers "Active Learners" and the heatmap. Record an event
whenever a learner does something meaningful (opens a lesson, submits a quiz):

```ts
await supabase.from("activity_events").insert({ user_id: user.id, kind: "lesson_view" });
```

This wiring into the learner app is part of the learner-side Supabase work.

## 5. Notes and remaining work

- **Zero-valued metrics are expected at first**: revenue (no purchases yet),
  quiz scores (no attempts yet), heatmap/active learners (no activity events
  yet). They populate as the learner flows start writing those tables.
- The course builder always creates a **new** course; editing an existing
  course through the builder is future work.
- Assignments and certificates pages are placeholders ("coming soon") — no
  data domain exists for them yet. Admin profile/settings and the permission
  matrix remain static UI.
- The learner-side pages are wired to Supabase (see section 6); their
  writes to `enrollments`, `activity_events`, `purchases`, `quiz_attempts`,
  and `lesson_progress` feed the admin analytics automatically.

## 6. Learner flow migration

Run:
[`supabase/migrations/20260718090000_learner_flow.sql`](../supabase/migrations/20260718090000_learner_flow.sql)

This adds:

| Object | Purpose |
| --- | --- |
| `lesson_progress` | Per-lesson completion; a security-definer trigger recomputes `enrollments.progress` and sets `completed_at` at 100% |
| `favorites` | Learner wishlist (owner-only RLS) |
| `cart_items` | Learner cart (owner-only RLS) |
| `profiles.preferences` | JSONB store for learner notification/preference toggles |

How the learner app maps to the schema:

| Learner surface | Source |
| --- | --- |
| Catalog (trending/recent/categories/search) | Published + publicly listed `courses` with `categories` and nested lesson durations, hydrated once per navigation via the learner layout |
| Course detail | `courses` + ordered `modules`; enroll card state from `enrollments`/`favorites`/`cart_items` |
| Enroll / cart / checkout | Server actions validate pricing server-side; checkout records `purchases` and enrolls (no payment gateway yet — swap in Stripe before charging real cards) |
| Course player | `modules` + `lessons` with per-lesson completion from `lesson_progress`; "Complete and Continue" writes `lesson_progress` + `activity_events` |
| Quizzes | Graded **server-side** from `lessons.quiz_questions`; correct answers are stripped before questions reach the client; attempts land in `quiz_attempts` |
| Dashboard / My Courses | `enrollments` join `courses`; streak + weekly chart from `activity_events`; certificates from `issued_certificates` |
| Profile | `profiles` + aggregates (avg quiz score, per-category progress, derived badges) |
| Settings | `profiles` fields (personal info), `profiles.preferences` (toggles), `purchases` (billing history), Supabase Auth (password) |

## 7. Reviews, notifications & certificate issuance migration

Run:
[`supabase/migrations/20260719090000_reviews_notifications_certs.sql`](../supabase/migrations/20260719090000_reviews_notifications_certs.sql)

This adds:

| Object | Purpose |
| --- | --- |
| `reviews` | Course ratings (1–5 + comment) by enrolled learners; trigger keeps denormalized `courses.rating_avg` / `rating_count` in sync |
| `notifications` | Per-learner notifications; rows are written by security-definer triggers (learners can only read + mark read) |
| Enrollment trigger | Inserts a welcome notification on enroll |
| Completion trigger | When `enrollments.completed_at` transitions to set, auto-issues the course's certificate (`issued_certificates`, unique per learner/template) and notifies the learner |

Learner surfaces on top of this: real ratings on catalog cards/detail ("New" when unrated), a review form on the course detail page, the notification bell (DB-backed read state), and the assignments page (quiz lessons across enrolled courses with best scores from `quiz_attempts` — matching the admin assignments screen).
