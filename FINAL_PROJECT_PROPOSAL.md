# Final Project Proposal — ExpenseIQ AI Pro

| Field | Value |
|-------|--------|
| **Proposed title** | ExpenseIQ AI Pro |
| **Base product** | ExpenseIQ AI (Sessions 1–2 deliverable) |
| **Internship track** | Final two weeks |
| **Document status** | Submission-ready proposal |
| **Dates** | _Week 1 start: ________ / Week 2 end: _________ |
| **Live demo** | [https://expenseiq-ai-three.vercel.app](https://expenseiq-ai-three.vercel.app) |
| **Repository** | [github.com/noorulemana3-droid/ExpenseIQ-AI](https://github.com/noorulemana3-droid/ExpenseIQ-AI) |

---

## 1. Executive summary

**ExpenseIQ AI Pro** is a two-week extension of the shipped ExpenseIQ AI platform. Phase 1 already delivers cross-platform expense tracking (Web, Android, Desktop, Chrome Extension) with Supabase Auth, Prisma CRUD, AI category suggestions, Realtime sync, and Canvas analytics. Phase 2 adds **receipt OCR assist**, **per-category budget caps**, and **insight cards** — thin vertical slices on the same backend — so users move from “log spending” to “understand and control spending” without a rewrite.

---

## 2. Problem statement

People track money across notes apps, bank apps, spreadsheets, and browser checkouts, but rarely have **one AI-assisted workspace** that:

- Captures expenses quickly (including from the browser)
- Explains spending with clear visuals
- Works on phone and desktop under the same account
- Turns receipts and habits into practical budget guidance

Consumer finance apps are often closed ecosystems, heavy to customize, or poor fits for a developer-friendly, explainable demo. Students and early professionals need something **focused, extensible, and demonstrable end-to-end**.

---

## 3. Current system (Phase 1 — delivered)

ExpenseIQ AI is live and multi-client. Reviewers can verify against the links above.

| Area | Status |
|------|--------|
| Email signup / login / logout | Done |
| Forgot password (email reset → `/update-password`) | Done |
| Protected dashboard + expense CRUD | Done |
| AI “Suggest category” (OpenAI or keyword fallback) | Done |
| Supabase Realtime sync + toasts | Done |
| HTML Canvas analytics (`/analytics`) | Done |
| Chrome Extension Quick Add | Done |
| Android (Expo) + mobile API | Done |
| Desktop (Tauri shell over web UI) | Done |
| Downloads page (`/downloads`) | Done |
| Vercel production deploy | Done |

**Architecture today:** Web (Next.js) is the primary UI and API host. Mobile calls `/api/mobile/expenses` with a Bearer token. Desktop embeds the web app. Extension posts Quick Add expenses through the web API; all clients share one Supabase Auth + Postgres project.

---

## 4. Proposed solution (Phase 2 — Pro)

**ExpenseIQ AI Pro** extends Phase 1 into a lighter personal finance manager on the same stack:

1. **Receipt upload + OCR assist** — Photo/PDF → suggested amount, title, category; user confirms and saves.  
2. **Monthly budget caps** — Per-category limits with simple overspend warnings.  
3. **Insight cards** — Short, data-backed lines (e.g. “You spent X% more on Food this week”).  
4. **P1 polish** — CSV export, theme toggle, harder extension auth, signed Android preview, desktop packaging notes.

Users still manage expenses and sync across **Web, Android, Desktop, and Chrome Extension**; Pro adds guidance on top of capture.

---

## 5. Objectives and success criteria

### Objectives

- Ship three P0 Pro features without breaking Phase 1 platforms.  
- Keep one shared Supabase + Next.js backend for all clients.  
- Prefer manual-edit fallbacks when AI/OCR is uncertain.  
- Leave a clear Loom/demo path for mentorship review.

### Demo success criteria (acceptance)

- [x] Upload a receipt → fields prefilled → user saves an expense _(web form OCR assist)_
- [x] Set a Food (or other) budget → warning when spending exceeds the cap
- [x] Dashboard shows at least one insight card from real aggregates
- [ ] Existing Realtime, Canvas, Extension, Android, and Desktop flows still work
- [ ] Live Vercel URL remains healthy after deploy  

---

## 6. Target users

- Students and interns managing a monthly budget  
- Young professionals who want lightweight expense tracking  
- Mentorship / portfolio audiences evaluating full-stack + mobile + desktop skills  

---

## 7. Key features (two-week scope)

| Feature | Description | Priority |
|---------|-------------|----------|
| Receipt upload + OCR assist | Photo/PDF → suggested amount/title/category | **P0** |
| Monthly budget caps | Per-category limits + simple alerts | **P0** |
| Insight cards | “You spent X% more on Food this week” | **P0** |
| Export CSV | Download expenses for a date range | P1 |
| Dark/light theme toggle | Prefer-color-scheme + manual switch | P1 |
| Hardened extension | Production host permissions + tighter auth | P1 |
| Signed Android preview | EAS preview APK on Downloads page | P1 |
| Desktop packaging notes | Document/prod packaging improvements | P2 |

**Out of scope for two weeks:** bank aggregators, multi-currency FX engine, team/org accounts, App Store / Play Store production release.

---

## 8. Architecture (Phase 2)

```mermaid
flowchart LR
  subgraph clients [Clients]
    Web[Next.js_Web]
    Mobile[Expo_Android]
    Desktop[Tauri_Desktop]
    Ext[Chrome_Extension]
  end

  subgraph app [Application]
    Next[Next.js_API_Actions]
  end

  subgraph data [Data_AI]
    Prisma[Prisma]
    PG[(Supabase_Postgres)]
    Auth[Supabase_Auth_Realtime]
    Storage[Supabase_Storage]
    OCR[OCR_Vision_Route]
    Insights[Insight_Aggregations]
  end

  Web --> Next
  Mobile --> Next
  Desktop --> Web
  Ext --> Next
  Next --> Prisma
  Prisma --> PG
  Next --> Auth
  Next --> Storage
  Storage --> OCR
  OCR --> Next
  Next --> Insights
  Insights --> PG
```

Receipts land in Storage; an OCR route returns suggestions into the existing expense form. Budgets and insights are new tables/queries beside `expenses`, not a second product.

---

## 9. Technology stack

**Reuse (Phase 1):**

- Next.js 15 (App Router) + TypeScript + Tailwind  
- Prisma + Supabase PostgreSQL  
- Supabase Auth + Realtime  
- Expo (Android) + Tauri (Desktop) + Chrome Extension (MV3)  
- Optional OpenAI (`gpt-4o-mini`) for categorization  

**Add (Phase 2 — minimal):**

- Supabase Storage (receipt objects)  
- Server route for OCR (OpenAI Vision or equivalent)  
- Lightweight insight queries (SQL / Prisma aggregations)  
- Budget model (per-user, per-category monthly caps)  

---

## 10. Why this is realistic in two weeks

1. **Foundation exists** — Auth, CRUD, Realtime, Canvas, mobile, desktop, extension already ship.  
2. **Vertical slices** — Each P0 is a thin layer (upload + one AI route + one model + one UI card).  
3. **Clear P0 set** — Receipts, budgets, and insights are demoable without architecture rewrite.  
4. **Shared backend** — One Supabase project continues to feed every client.  
5. **Risks capped** — No bank SDKs; OCR always allows manual edit if AI fails.

---

## 11. Two-week plan

### Week 1 — Capture and control

| Day | Focus |
|-----|--------|
| Mon | Supabase Storage bucket + RLS sketch; Prisma fields for receipt URL |
| Tue | Web upload UI on new/edit expense; signed upload path |
| Wed | OCR API route + map response → form fields; fallback copy if OCR fails |
| Thu | Budget model (caps per category); dashboard progress / warning UI |
| Fri | Wire budget checks on create/update; smoke-test Realtime + mobile list |

### Week 2 — Insights and polish

| Day | Focus |
|-----|--------|
| Mon | Insight aggregation queries + insight cards on dashboard |
| Tue | CSV export (P1); theme toggle if time allows |
| Wed | Extension host/auth harden (P1); Downloads page notes for APK |
| Thu | Regression pass: web, extension, Android, desktop; fix blockers |
| Fri | Deploy Vercel; update Loom; freeze proposal/demo script |

---

## 12. Risks and mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| OCR misreads amount/merchant | Bad autofill | Always show editable fields; keyword category fallback |
| Supabase email / reset SMTP flaky | Forgot-password demos fail | Document confirm-email settings; use known test inbox |
| Mobile `EXPO_PUBLIC_API_URL` stale LAN IP | Phone hangs after login | Document current Network URL; 12s fetch timeout + Retry |
| Windows App Control blocks `cargo` | Desktop rebuild fails | Document Smart App Control; demo via browser if blocked |
| Scope creep into bank sync | Misses two-week deadline | Hard out-of-scope list; P1 only after P0 demo-ready |
| OpenAI quota / missing key | OCR/category offline | Keyword / empty-suggest path already used for categories |

---

## 13. Future scope (after internship)

- Bank / CSV import wizards  
- Collaborative households  
- Push notifications for budget breaches  
- iOS client  
- Full offline-capable desktop bundle  

---

## 14. Mentorship ask

Please confirm before Week 1 kickoff:

1. P0 set (receipt OCR + budgets + insight cards) is accepted as the Pro demo bar.  
2. Any required report template beyond this markdown (PDF cover page, word count, etc.).  
3. Preferred Loom length and whether mobile/desktop must appear in the final Pro video or only Phase 1 regression.

Happy to adjust P0 vs P1 privately with the mentorship team.
