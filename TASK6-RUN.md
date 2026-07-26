# Task 6 — Run guide (Mobile + Desktop)

## Before you start (important on this PC)

1. **Free disk space** — keep at least **2 GB** free on `C:`. Below ~500 MB, Metro runs out of memory and installs break.
2. **Only one Next.js** — must be on **port 3000** (not 3001).
3. **Only one Expo** — must be on **port 8081** (not 8082).
4. If ports are busy or you see “heap out of memory”, reset Node:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

5. Do **not** press `w` in Expo (web). This task is Android-only.
---

## Part A — Android (Expo + Expo Go)

### Terminal 1 — Web API (required)

From the **repo root**:

```bash
npm run dev
```

Wait until you see: `Local: http://localhost:3000`

### Terminal 2 — Expo

```bash
cd apps/mobile
npm start
```

- Scan the QR code with **Expo Go** (SDK 54).
- Phone and PC must be on the **same Wi‑Fi**.
- Do **not** press `w` (web) — this app is for Android.

### Env (`apps/mobile/.env`)

| Variable | Value |
|----------|--------|
| `EXPO_PUBLIC_SUPABASE_URL` | Same as web `.env.local` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Same as web anon key |
| `EXPO_PUBLIC_API_URL` | Phone: `http://YOUR_PC_LAN_IP:3000` · Emulator: `http://10.0.2.2:3000` |

Current LAN IP example: `http://10.222.89.5:3000`

### Demo checklist

- [ ] Login with your existing Supabase account  
- [ ] See expense list  
- [ ] Add expense  
- [ ] Edit expense  
- [ ] Delete expense  
- [ ] Change something on the web dashboard → phone updates (Realtime)

### If bundling fails

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
cd apps/mobile
Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
npm start
```

---

## Part B — Desktop (Tauri)

Desktop is a **native window** around the **same Next.js app**. No second backend.

### Prerequisites

1. [Rust](https://rustup.rs/) installed (`rustc --version` works)
2. Windows: [VS Build Tools](https://aka.ms/vs/17/release/vs_BuildTools.exe) → **Desktop development with C++**
3. Next.js running on port 3000

### Run

```bash
# Terminal 1 — repo root
npm run dev

# Terminal 2
cd apps/desktop
npm install
npm run dev
```

A desktop window opens at the web UI. Login / CRUD / Realtime work exactly like the browser.

### Demo checklist

- [ ] Window opens  
- [ ] Login  
- [ ] View / add / edit / delete expenses  
- [ ] Realtime still works  

---

## What to say in the demo

> Mobile uses React Native + Expo, talks to Supabase Auth and our Next.js `/api/mobile` routes with a Bearer token, and listens on the same Realtime broadcast channel as the web app.  
> Desktop uses Tauri + Rust as a thin shell that loads the existing Next.js frontend — one backend, three clients (web, Android, desktop).
