# Desktop (Tauri) — AI Expense Tracker

Minimum desktop shell for Task 6. Loads the **existing Next.js web app** in a native window — no second backend, no duplicate UI.

## Prerequisites

1. [Rust toolchain](https://rustup.rs/) (`rustc`, `cargo`)
2. Web app running: from repo root, `npm run dev` → http://localhost:3000
3. On Windows: [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) with **Desktop development with C++**

## Run (development)

```bash
# Terminal 1 — Next.js (login, CRUD, Realtime all live here)
npm run dev

# Terminal 2 — Tauri window
cd apps/desktop
npm install
npm run dev
```

Or from the repo root: `npm run desktop` (still requires Next.js on port 3000).

`tauri.conf.json` sets `devUrl` to `http://localhost:3000`, so the desktop window is the same app as the browser.

## Production build

```bash
cd apps/desktop
npm run build
```

The packaged app ships a small fallback page (`public/index.html`) that redirects to the local Next.js server. For demos, keep `npm run dev` (or `npm start` after `npm run build` at the repo root) running alongside the desktop binary.

## Structure

| Path | Purpose |
|------|---------|
| `src-tauri/` | Rust entry + Tauri config |
| `src-tauri/tauri.conf.json` | Window size, `devUrl`, icons |
| `public/index.html` | Fallback redirect for packaged builds |

## Demo checklist

- [ ] Desktop window opens to the web UI
- [ ] Sign in
- [ ] View / add / edit / delete expenses
- [ ] Realtime updates (second window or phone) still work
