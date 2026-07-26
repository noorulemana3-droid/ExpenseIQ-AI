# ExpenseIQ AI

**Smart Expense Tracking. Everywhere.**

Small Next.js app for authenticating users and managing expenses, with AI category suggestion — plus Android (Expo), Desktop (Tauri), and Chrome extension.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- Supabase Auth
- Prisma ORM + Supabase PostgreSQL
- Optional OpenAI category suggestions (keyword fallback if no API key)

## Features

- Sign up / login / logout
- Protected dashboard routes
- Expense CRUD (create, read, update, delete)
- AI “Suggest category” from the expense title
- **Realtime expense sync** (Supabase Realtime) with live toast notifications
- **Analytics canvas chart** (HTML Canvas API — no chart libraries)
- **Chrome extension Quick Add** (`extension/`)
- **Android (Expo)** (`apps/mobile`)
- **Desktop (Tauri)** (`apps/desktop`)

## Cross-platform (Task 6)

```
apps/
  web/       → notes only (Next.js stays at repo root)
  mobile/    → React Native + Expo
  desktop/   → Tauri + Rust shell around the web app
shared/
  types/     → shared expense types
```

### Mobile

```bash
npm run dev                 # terminal 1 — API + Supabase-backed web
cd apps/mobile && npm install && npx expo start
```

### Desktop

Install [Rust](https://rustup.rs/), then:

```bash
npm run dev                 # terminal 1 — must be running
cd apps/desktop && npm install && npm run dev
```

Both apps reuse the same Supabase project, Prisma database, and auth.

## Chrome extension (Task 5)

Folder: [`extension/`](./extension)

1. Run the web app (`npm run dev`)
2. Sign in → Dashboard → **Copy User ID**
3. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → select `extension/`
4. In the popup settings, paste User ID + API key `expense-tracker-extension-dev`
5. Save an expense — it appears on the live dashboard via Realtime

See [`extension/README.md`](./extension/README.md) for the full Loom demo checklist.

## Analytics (Task 4)

Open [/analytics](http://localhost:3000/analytics) to see spending by category.

- Data is loaded with Prisma on the server
- Bars, axes, and labels are drawn with `canvas.getContext("2d")`
- **Refresh Chart** redraws; the chart also redraws on window resize

Key files:

- `src/app/(app)/analytics/page.tsx`
- `src/components/ExpenseCanvas.tsx`
- `src/lib/chart.ts`

## Realtime (Task 3)

The dashboard subscribes to `postgres_changes` on `public.expenses`.

1. Apply realtime SQL (publication + RLS select policies):

```bash
npx prisma db execute --file prisma/realtime.sql --schema prisma/schema.prisma
```

2. Open the dashboard in two browser windows, signed in as the same user.
3. Add / edit / delete an expense in one window — the other updates instantly and shows a toast.

Key files:

- `src/lib/supabase.ts` — browser client
- `src/hooks/useRealtimeExpenses.ts` — subscribe / unsubscribe
- `src/components/expenses/ExpenseList.tsx` — live list + toasts

## Project structure

```
apps/
  web/                  # Layout note (Next.js lives at repo root)
  mobile/               # Expo Android client
  desktop/              # Tauri desktop shell
shared/
  types/                # Shared expense types
  utils/                # Shared format helpers
prisma/                 # Prisma schema
src/
  app/
    login/              # Login page
    signup/             # Signup page
    (app)/
      dashboard/        # Expense list
      expenses/         # Add / edit forms
    actions/            # Server Actions (CRUD)
    api/ai/             # Category suggestion API
    api/mobile/         # Bearer-auth CRUD for Expo
    auth/callback/      # Supabase auth callback
  components/           # Auth, expense, layout UI
  lib/                  # Prisma, Supabase, AI helpers
  types/                # Web TypeScript types
  utils/                # Format helpers
  middleware.ts         # Auth protection
```

## Setup

1. Copy env template and fill in Supabase values:

```bash
cp .env.example .env.local
```

2. In Supabase:
   - Create a project
   - Copy **Project URL** and **anon key** into `.env.local`
   - Copy the Postgres **connection strings** into `DATABASE_URL` and `DIRECT_URL`
   - Auth → Providers → Email enabled
   - **Disable “Confirm email”** (recommended). Supabase’s free email service often does not deliver confirmation messages, which blocks login.

3. Push the schema and generate the client:

```bash
npm run db:push
npm run db:generate
```

4. Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## AI category suggestion

- Click **Suggest category** after entering a title (e.g. `Pizza and Coke` → `Food`).
- With `OPENAI_API_KEY` set, suggestions use OpenAI (`gpt-4o-mini`).
- Without a key, a built-in keyword classifier is used so the feature still works.

## Out of scope

Email notifications, reCAPTCHA, 2FA, and a separate iOS app are intentionally not included.
Realtime, the Chrome extension, Android (Expo), and Desktop (Tauri) are covered in Tasks 3–6.
"# ExpenseIQ-AI" 
