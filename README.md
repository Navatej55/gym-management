# GymOS — Gym Management & NFC Attendance Demo

A dark-themed gym management system built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (Postgres, Auth, Row Level Security)**, **Recharts**, and **react-day-picker**.

---

## Features

- **Role-Based Access Control (Proxy + Supabase RLS)**:
  - **Super Admin (`/admin`)**: KPIs & Recharts (revenue by plan, signups over time), manage managers & trainers (edit/deactivate), full Plans CRUD, view all members & attendance, and onboard any role.
  - **Manager (`/manager`)**: Searchable/filterable trainer & member tables with today's in/out timestamps, attendance lookup by person & date range, suspend/reactivate NFC with confirmation dialog, assign/reassign trainers, and onboard trainers/members.
  - **Trainer (`/trainer`)**: RLS-enforced list of assigned students with profile/plan/attendance modal, plus own attendance calendar and shift timestamps.
  - **Member (`/member`)**: Single-screen monthly attendance calendar (click any green day to view check-in and check-out times).
- **Simulated NFC Kiosk (`/nfc-simulator`)**:
  - Auto-provisioned `NFC-XXXXXXXX` serial numbers via a Postgres trigger on `profiles`.
  - Tap with active NFC (no open session today) → records **IN**.
  - Tap again with open session → records **OUT**.
  - Tap with suspended or unknown NFC → **Access denied**.
- **Onboarding Flows**:
  - Multi-step Staff onboarding (Manager / Trainer).
  - 5-step Member onboarding wizard (Personal details → Trainer Yes/No → Filtered plan cards + trainer auto-assign/pick → Simulated Card/Cash payment → Confirmation with NFC serial).

---

## Setup Instructions

### 1. Create a Supabase Project
1. Create a new project at [supabase.com](https://supabase.com) (or start local Supabase via `supabase start`).
2. Copy your Project URL, `anon` public key, and `service_role` secret key from **Project Settings → API**.

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```bash
cp .env.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Run Migrations & Seed Data
In the **Supabase SQL Editor** (or via Supabase CLI), run these files in order:
1. `supabase/migrations/001_initial_schema.sql` — creates enums, tables, and indexes.
2. `supabase/migrations/002_rls_and_triggers.sql` — creates the NFC auto-generation trigger, `get_my_role()` helper, and RLS policies.
3. `supabase/seed.sql` — seeds 1 super admin, 2 managers, 3 trainers, 15 members, 5 plans, memberships, payments, and 30 days of attendance logs.

### 4. Install & Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials

All seeded accounts share the password **`Demo@1234`** (also clickable on the `/login` page):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@gymos.demo` | `Demo@1234` |
| **Manager** | `manager@gymos.demo` | `Demo@1234` |
| **Trainer** | `trainer@gymos.demo` | `Demo@1234` |
| **Member** | `member@gymos.demo` | `Demo@1234` |
