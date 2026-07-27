# ExpenseIQ AI — Vercel Deployment Guide

**Smart Expense Tracking. Everywhere.**

This document prepares the Next.js web app for production on [Vercel](https://vercel.com).

**Current production URL:** [https://expenseiq-ai-three.vercel.app](https://expenseiq-ai-three.vercel.app)

Vercel project: `expenseiq-ai` (team: `mern-stack-developer-intern`)

---

## Prerequisites

- GitHub repo: `https://github.com/noorulemana3-droid/ExpenseIQ-AI`
- Supabase project (Auth + PostgreSQL + Realtime)
- Vercel account linked to GitHub
- `.vercelignore` excludes `apps/mobile`, `apps/desktop`, and `node_modules` (Tauri `target/` alone is multi‑GB)

---

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Required | Notes |
|----------|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `DATABASE_URL` | Yes | **Pooled** connection (`?pgbouncer=true`, port `6543`) |
| `DIRECT_URL` | Yes | **Direct/session** URL for Prisma (port `5432`) |
| `OPENAI_API_KEY` | Optional | AI category suggestions; keyword fallback if empty |
| `EXTENSION_API_KEY` | Recommended | Must match Chrome extension popup setting |

Use **Production**, **Preview**, and **Development** scopes as needed. Redeploy after changing env vars.

Also set in Supabase Auth → URL configuration:

- Site URL → your Vercel URL (e.g. `https://expenseiq-ai.vercel.app`)
- Redirect URLs → `https://YOUR_DOMAIN/auth/callback`

---

## Deployment checklist

1. [ ] `npm run build` succeeds locally (`prisma generate && next build`)
2. [ ] All env vars present in Vercel
3. [ ] Supabase Auth redirect URLs include the live domain
4. [ ] Prisma `DATABASE_URL` + `DIRECT_URL` both set (required by `schema.prisma`)
5. [ ] Push `main` to GitHub
6. [ ] Import project in Vercel (Framework Preset: **Next.js**)
7. [ ] Build command: `prisma generate && next build` (or leave default if `package.json` build is used)
8. [ ] Install Command: `npm install`
9. [ ] Output: default Next.js
10. [ ] Deploy → open live URL
11. [ ] Verify `/login`, signup, dashboard CRUD, analytics canvas, AI suggest
12. [ ] Verify Realtime with two browser tabs
13. [ ] Update README **Live demo** section with the production URL

---

## Deploy via CLI (optional)

```bash
npm i -g vercel
vercel login
vercel          # preview
vercel --prod   # production
```

---

## Production verification

| Area | How to verify |
|------|----------------|
| Auth | Sign up / login / logout on live URL |
| CRUD | Create, edit, delete expense |
| AI | Suggest category on New Expense |
| Realtime | Two tabs → change in one updates the other |
| Canvas | `/analytics` draws bars |
| Downloads | `/downloads` serves files |
| Mobile API | Point Expo `EXPO_PUBLIC_API_URL` at live URL for production demos |

---

## Notes

- Mobile (Expo) and Desktop (Tauri) are **not** hosted on Vercel; they connect to the deployed API/web.
- Chrome extension `host_permissions` may need the production origin added for live API calls.
- Do not commit `.env.local` or secrets.
