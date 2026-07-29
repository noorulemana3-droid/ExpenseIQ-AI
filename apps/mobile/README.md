# Mobile (Expo) — AI Expense Tracker

Minimum Android client for Task 6 (**Expo SDK 54** — required for current Expo Go).

Reuses the existing Next.js `/api/mobile` routes and the same Supabase Auth + Realtime project as the web app.

## Screens

| Screen | Role |
|--------|------|
| Login | Supabase email/password |
| Dashboard | Expense list + delete + realtime |
| Add / Edit Expense | Create or update via API |

## Setup

1. Copy env template and fill with the **same** Supabase values as the web app:

```bash
cd apps/mobile
cp .env.example .env
```

2. Start the web API from the repo root (required for CRUD):

```bash
npm run dev
```

3. Install and launch Expo:

```bash
cd apps/mobile
npm install
npx expo start
```

4. Press `a` for Android emulator, or scan the QR code with Expo Go.

### API URL tips

| Environment | `EXPO_PUBLIC_API_URL` |
|---|---|
| Android emulator | `http://10.0.2.2:3000` (default) |
| Physical phone | `http://YOUR_PC_LAN_IP:3000` |
| Expo web | `http://localhost:3000` |

## Architecture

- **Auth** → Supabase JS client (`src/lib/supabase.ts`)
- **CRUD** → `Authorization: Bearer <access_token>` → `/api/mobile/expenses`
- **Realtime** → `postgres_changes` on `expenses` + broadcast `expenses-sync` / `expense_change`
- **Types** → `shared/types/expense.ts`

## Demo checklist

- [ ] Sign in with an existing web account
- [ ] See the expense list
- [ ] Add an expense
- [ ] Edit an expense
- [ ] Delete an expense
- [ ] Change an expense on the web dashboard and watch the phone update
