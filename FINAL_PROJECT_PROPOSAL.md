# Final Project Proposal — ExpenseIQ AI Pro

**Internship track:** Final two weeks  
**Base product:** ExpenseIQ AI (current submission)  
**Proposed title:** ExpenseIQ AI Pro  

---

## Problem Statement

Individuals track spending across many tools — notes apps, bank apps, spreadsheets, and browser checkouts — but lack a **single AI-assisted workspace** that:

- Captures expenses quickly (including from the browser)
- Explains spending patterns with clear visuals
- Works on phone and desktop with the same account
- Turns receipts and habits into practical budget guidance

Existing consumer finance apps are often closed ecosystems, heavy to customize, or weak at developer-friendly cross-platform demos. Students and early professionals need something **focused, explainable, and extensible**.

---

## Solution

**ExpenseIQ AI Pro** extends the current ExpenseIQ AI platform into an AI-powered cross-platform personal finance manager. Users manage expenses, analyze habits, upload receipts, receive budgeting insights, and sync data across **Web, Android, Desktop, and Chrome Extension** — built on the stack already delivered in Sessions 1–2.

---

## Target Users

- Students and interns managing a monthly budget  
- Young professionals who want lightweight expense tracking  
- Mentorship / portfolio audiences evaluating full-stack + mobile + desktop skills  

---

## Key Features (two-week scope)

| Feature | Description | Priority |
|---------|-------------|----------|
| Receipt upload + OCR assist | Photo/PDF → suggested amount/title/category | P0 |
| Monthly budget caps | Per-category limits + simple alerts | P0 |
| Insight cards | “You spent X% more on Food this week” | P0 |
| Export CSV | Download expenses for a date range | P1 |
| Dark/light theme toggle | Prefer-color-scheme + manual switch | P1 |
| Hardened extension | Production host permissions + tighter auth | P1 |
| Signed Android preview | EAS preview APK on Downloads page | P1 |
| Desktop offline shell note | Document/prod packaging improvements | P2 |

Out of scope for two weeks: bank aggregators, multi-currency FX engine, team/org accounts, App Store release.

---

## Technology Stack

**Already in place (reuse):**

- Next.js 15 (App Router) + TypeScript + Tailwind  
- Prisma + Supabase PostgreSQL  
- Supabase Auth + Realtime  
- Expo (Android) + Tauri (Desktop) + Chrome Extension  
- Optional OpenAI for categorization  

**Add in Pro (minimal):**

- Supabase Storage (receipts)  
- Server route for OCR (OpenAI Vision or similar)  
- Lightweight insight queries (SQL aggregations)  

---

## Why this is realistic in two weeks

1. **Foundation exists** — Auth, CRUD, Realtime, Canvas, mobile, desktop, extension already work.  
2. **Vertical slices** — Each Pro feature is a thin layer on known APIs (Storage upload, one AI route, one insights query).  
3. **Clear P0 set** — Receipts + budgets + insights are demonstrable without rewriting architecture.  
4. **Shared backend** — One Supabase project continues to feed web/mobile/desktop/extension.  
5. **Known risks capped** — No new native payment SDKs; OCR has a manual-edit fallback if AI fails.

**Suggested week plan**

| Week | Focus |
|------|--------|
| Week 1 | Storage + receipt upload UI, OCR suggest, budget model + caps |
| Week 2 | Insight cards, CSV export, Downloads APK/desktop polish, Loom update |

---

## Future Scope (after internship)

- Bank/CSV import wizards  
- Collaborative households  
- Push notifications for budget breaches  
- iOS client  
- Full offline-capable desktop bundle  

---

## Success criteria (demo)

- Upload a receipt → fields prefilled → user saves expense  
- Set a Food budget → warning when exceeding  
- Dashboard shows at least one AI-generated insight card  
- Existing Realtime / Canvas / Extension / Android / Desktop still work  

---

## Mentorship note

Happy to refine P0 vs P1 privately with the mentorship team before Week 1 starts.
