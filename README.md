# Expense IQ AI

**Smart Expense Tracking. Everywhere.**

Portfolio full-stack project: a cross-platform personal expense tracker with Supabase authentication, Prisma-backed CRUD, AI-assisted categorization, budgets & insights, HTML Canvas analytics, live Realtime sync, a Chrome extension, an Expo Android app, and a Tauri desktop shell.

**Status:** Complete portfolio demo (not a commercial SaaS launch).

**Repository:** [github.com/noorulemana3-droid/ExpenseIQ-AI](https://github.com/noorulemana3-droid/ExpenseIQ-AI)

**Live demo:** [https://expenseiq-ai-three.vercel.app](https://expenseiq-ai-three.vercel.app)

---

## Features

- Email signup / login / logout (Supabase Auth)
- Forgot password (email reset link)
- Receipt scan / OCR assist (optional OpenAI Vision)
- Monthly category budgets + overspend alerts
- AI insight cards on the dashboard
- CSV export of expenses
- Search + category filter on expenses
- Duplicate expense (one click)
- Monthly overall spending goal
- Light / dark theme toggle
- Protected dashboard routes
- Expense CRUD (create, read, update, delete)
- AI “Suggest category” from expense title (OpenAI or keyword fallback)
- Supabase Realtime expense sync + toast notifications
- HTML Canvas analytics (no chart libraries)
- Chrome Extension Quick Add
- Android app (React Native + Expo)
- Desktop app (Tauri wrapping the web UI)
- Downloads page for Android / Desktop / Extension artifacts

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Web | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Auth / DB / Realtime | Supabase Auth, PostgreSQL, Realtime |
| ORM | Prisma |
| AI | Optional OpenAI (`gpt-4o-mini`) + keyword fallback |
| Android | React Native, Expo SDK 54 |
| Desktop | Tauri 2 (Rust shell) |
| Extension | Chrome Manifest V3 |

---

## Architecture

```
┌─────────────┐  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐
│  Next.js    │  │ Expo Android│  │ Tauri Desktop│  │ Chrome Ext  │
│  Web UI     │  │             │  │ (loads web)  │  │ Quick Add   │
└──────┬──────┘  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘
       │                │                │                 │
       └────────────────┴────────────────┴─────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │ Supabase Auth + PG    │
                    │ Prisma · Realtime     │
                    │ Next.js API / Actions │
                    └───────────────────────┘
```

- **Web** (repo root `src/`) is the primary UI and API host.
- **Mobile** calls `/api/mobile/expenses` with a Bearer token.
- **Desktop** embeds `http://localhost:3000` (or production URL) in a native window.
- **Extension** posts Quick Add expenses via the web API + Realtime.

---

## Installation

```bash
git clone https://github.com/noorulemana3-droid/ExpenseIQ-AI.git
cd ExpenseIQ-AI
npm install
cp .env.example .env.local
# Fill in Supabase + database values (see Environment Variables)
npm run db:push
npm run db:generate
```

---

## Environment Variables

Copy from [`.env.example`](./.env.example):

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `DATABASE_URL` | Yes | Pooled Postgres URL (`pgbouncer`, port 6543) |
| `DIRECT_URL` | Yes | Direct/session URL for Prisma (port 5432) |
| `OPENAI_API_KEY` | No | Smarter AI categories |
| `EXTENSION_API_KEY` | Recommended | Must match extension popup setting |

**Mobile** (`apps/mobile/.env`):

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3000
```

In Supabase Auth: enable Email; under **Providers → User Signups**, disable “Confirm email” for smoother demos. Apply Realtime SQL:

```bash
npx prisma db execute --file prisma/realtime.sql --schema prisma/schema.prisma
```

---

## Running the Project

### Web

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build (local)

```bash
npm run build
npm start
```

---

## Building Android App

```bash
npm run dev                                    # API must be reachable
cd apps/mobile
npm install
npx expo start        or npm start                          # Expo Go on device/emulator
```

For a release APK later (EAS):

```bash
npx eas build -p android --profile preview
```

Until then, `/downloads` serves an Android placeholder file.

---

## Building Desktop App

Requires [Rust](https://rustup.rs/) and MSVC Build Tools (Windows).

```bash
npm run dev                                    # Next.js on :3000
cd apps/desktop
npm install
npm run dev                                    # Tauri window
```

Release installer:

```bash
cd apps/desktop
npm run build
```

Attach the produced installer under `public/downloads/` and update the Downloads page.

---

## Chrome Extension Setup

1. Run the web app (`npm run dev` or live Vercel URL).
2. Sign in → Dashboard → copy **User ID**.
3. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → select `extension/`.
4. In the popup, paste User ID and API key (`EXTENSION_API_KEY` / default `expense-tracker-extension-dev`).
5. Quick Add an expense — it appears on the dashboard via Realtime.

Or download the ZIP from `/downloads` and extract before loading unpacked.

---

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full Vercel checklist.

Summary:

1. Push to GitHub  
2. Import on Vercel (Next.js)  
3. Set env vars (`NEXT_PUBLIC_SUPABASE_*`, `DATABASE_URL`, `DIRECT_URL`, optional keys)  
4. Update Supabase Auth Site URL + `/auth/callback` redirect  
5. Deploy and verify login + CRUD  

Build command in `package.json`: `prisma generate && next build`.

---

## Screenshots

| Screen | Preview |
|--------|---------|
| Login | ![Login](docs/screenshots/login.png) |
| Dashboard | ![Dashboard](docs/screenshots/dashboard.png) |
| Analytics (Canvas) | ![Analytics](docs/screenshots/analytics.png) |
| Android | ![Android](docs/screenshots/android.png) |
| Desktop | ![Desktop](docs/screenshots/desktop.png) |
| Extension | ![Extension](docs/screenshots/extension.png) |

Regenerate locally with: `node scripts/capture-screenshots.mjs` (app must be running on `:3000`).

---

## Folder Structure

```
├── apps/
│   ├── web/                 # Notes (Next.js lives at repo root)
│   ├── mobile/              # Expo Android client
│   └── desktop/             # Tauri desktop shell
├── extension/               # Chrome Manifest V3 extension
├── shared/                  # Shared types & format utils
├── prisma/                  # schema.prisma, realtime.sql
├── public/downloads/        # APK / desktop / extension artifacts
├── src/
│   ├── app/                 # App Router pages + API routes
│   ├── components/          # UI (auth, expenses, layout, canvas)
│   ├── hooks/               # Realtime hooks
│   ├── lib/                 # Prisma, Supabase, AI, chart helpers
│   └── middleware.ts        # Auth gate
├── DEPLOYMENT.md
├── LOOM_GUIDE.md
├── FINAL_PROJECT_PROPOSAL.md
├── SUBMISSION_CHECKLIST.md
└── README.md
```

---

## Documentation (Task 7)

| File | Purpose |
|------|---------|
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Vercel env + deploy checklist |
| [LOOM_GUIDE.md](./LOOM_GUIDE.md) | Loom demo script |
| [FINAL_PROJECT_PROPOSAL.md](./FINAL_PROJECT_PROPOSAL.md) | ExpenseIQ AI Pro — Phase 1/2 proposal (architecture, timeline, risks) |
| [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) | Final submission checklist |

---

## Future Improvements

Out of scope for this portfolio freeze (optional later learning):

- Signed Android APK + desktop installer on Downloads  
- Stripe billing / Pro plans  
- Bank CSV import wizards  
- iOS client  

---

## License

MIT License — see [LICENSE](./LICENSE) (or treat this repository as MIT for internship/portfolio use unless otherwise stated by the author).
