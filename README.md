# iProduce

Learning Management System (LMS) for course discovery, enrollment, and administration — focused on agriculture and related professional learning.

Built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS 4**.

---

## Features

### Learner
- Course catalog, search, categories, and trending lists
- Course detail, enrollment, cart, and checkout
- Learning player, assignments, and certificates
- Dashboard, favorites, my courses, profile, and settings

### Admin
- Dashboard with engagement and upload overview
- Course builder (curriculum, quizzes, thumbnails, student preview)
- Course, user, and admin management
- Analytics, assignments, certificates, profile, and settings

### Auth & info
- Login, signup, forgot/reset password, Google OAuth (Supabase Auth)
- Support, privacy, and terms pages

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Rich text | TipTap |
| Charts | Victory |
| Dates | date-fns, react-day-picker |

---

## Project structure

```
iproduce/
├── .husky/
│   └── pre-commit             # Runs lint-staged before each commit
├── docs/
│   ├── DESIGN.md              # Design system (colors, type, layout)
│   ├── HUSKY.md               # Beginner guide to Husky & lint-staged
│   ├── PRODUCTION.md          # Netlify + Supabase production checklist
│   └── SUPABASE_AUTH.md       # Supabase auth setup & migration
├── supabase/
│   └── migrations/            # SQL migrations (profiles, RLS)
├── public/
│   └── images/                # Logos and course imagery
├── src/
│   ├── app/                   # App Router pages & layouts
│   │   ├── auth/              # Login, signup, password flows
│   │   ├── learner/           # Learner experience
│   │   ├── admin/             # Admin experience
│   │   ├── support/           # Support
│   │   ├── privacy/           # Privacy policy
│   │   └── terms/             # Terms of service
│   ├── components/
│   │   ├── admin/             # Admin UI (dashboard, builder, etc.)
│   │   ├── auth/              # Auth forms & guards
│   │   ├── learner/           # Learner UI (catalog, player, etc.)
│   │   ├── info/              # Shared info-page shell
│   │   ├── icons/             # Icon components
│   │   └── ui/                # Shared primitives (Button, etc.)
│   ├── lib/
│   │   ├── admin/             # Admin data, navigation, course builder
│   │   ├── auth/              # Auth context & Supabase session helpers
│   │   └── learner/           # Learner data, navigation, catalog
│   └── tokens/                # Design tokens (colors, spacing, shadows)
├── AGENTS.md                  # Notes for AI coding agents
├── package.json
└── tsconfig.json              # Path alias: @/* → ./src/*
```

### Route map

| Area | Base path | Examples |
| --- | --- | --- |
| Home | `/` | Redirects to `/auth/login` |
| Auth | `/auth/*` | `/auth/login`, `/auth/signup`, `/auth/forgot-password` |
| Learner | `/learner/*` | `/learner/dashboard`, `/learner/courses`, `/learner/cart` |
| Admin | `/admin/*` | `/admin/dashboard`, `/admin/courses`, `/admin/analytics` |
| Info | `/support`, `/privacy`, `/terms` | — |

---

## Getting started

### Prerequisites

- Node.js 20+ (recommended)
- npm (or yarn / pnpm / bun)

### Install

```bash
npm install
```

### Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to login.

### Build & run production

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

---

## Demo auth

Auth uses **Supabase** (email/password + Google). See [`docs/SUPABASE_AUTH.md`](docs/SUPABASE_AUTH.md).

| Role | How to get access |
| --- | --- |
| Learner | Sign up at `/auth/signup` or continue with Google |
| Admin | Set `profiles.role = 'admin'` in Supabase SQL |
| Superadmin | Set `profiles.role = 'superadmin'` in Supabase SQL |

Session cookies are refreshed by `src/proxy.ts`. Do not commit `.env.local`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server (webpack) |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | Run ESLint |
| `npm run prepare` | Install Husky git hooks (runs on `npm install`) |

## Git hooks (Husky)

Husky runs on commit via `.husky/pre-commit`:

- **pre-commit** — `lint-staged` runs ESLint (with `--fix`) on staged `*.{js,jsx,ts,tsx}` files

After cloning, run `npm install` so the `prepare` script wires hooks. Hooks live under `.husky/`.

Full beginner guide: [`docs/HUSKY.md`](docs/HUSKY.md).

---

## Design system

Brand and UI guidance live in [`docs/DESIGN.md`](docs/DESIGN.md).

Runtime tokens are under `src/tokens/` (`colors`, `spacing`, `shadows`). Shared styling uses Tailwind with Inter as the primary typeface.

---

## Notes for contributors

- Import from `@/` (maps to `src/`).
- Prefer existing patterns under `components/`, `lib/`, and `tokens/` over new one-offs.
- This Next.js version may differ from older docs — check `node_modules/next/dist/docs/` and heed deprecation notices (see `AGENTS.md`).
- Much of the catalog, analytics, and management data is still mock/local; wire APIs when integrating a backend.
