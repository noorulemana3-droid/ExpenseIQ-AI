# Loom Demonstration Guide — ExpenseIQ AI

Use this script to record a clear internship demo (≈8–12 minutes).

**Suggested Loom title:** `ExpenseIQ AI — Full Stack Demo (Web, Realtime, Canvas, Extension, Android, Desktop)`

---

## Before you record

1. Start web: `npm run dev` → http://localhost:3000  
2. Start mobile: `cd apps/mobile && npm start` → Expo Go  
3. Start desktop: `cd apps/desktop && npm run dev` (web must be on :3000)  
4. Load Chrome extension from `extension/`  
5. Have a test account ready (or sign up during the video)  
6. Open two browser windows for Realtime  

---

## Demonstration script

### 1. Project Introduction (≈45s)

> “This is **ExpenseIQ AI** — Smart Expense Tracking. Everywhere.  
> It’s a cross-platform expense tracker built with Next.js 15, Supabase Auth and Realtime, Prisma, an AI category helper, HTML Canvas analytics, a Chrome extension, an Expo Android app, and a Tauri desktop shell.”

Show the GitHub repo briefly and the running web login page.

### 2. User Registration (≈30s)

- Open `/signup`  
- Create an account (or explain Confirm email is disabled in Supabase for demo)  
- Show success / redirect  

### 3. User Login (≈20s)

- Open `/login`  
- Sign in with the demo account  
- Land on the dashboard  

### 4. Dashboard (≈40s)

- Point out ExpenseIQ branding, summary cards (total / this month / transactions)  
- Live indicator (“Realtime sync active”)  
- Expense list with category icons  

### 5. Expense CRUD (≈90s)

- **Create** — Add expense (title, amount, category, notes) → success toast  
- **Read** — Show it in the list  
- **Update** — Edit the expense → toast  
- **Delete** — Delete with confirm → toast  

### 6. AI Expense Categorization (≈40s)

- New expense → type a title like `Pizza and Coke`  
- Click **Suggest category**  
- Show Food (or relevant) fill-in  
- Mention OpenAI when key is set, keyword fallback otherwise  

### 7. Real-time Synchronization (≈60s)

- Two browser windows, same user  
- Add/edit/delete in window A  
- Show list + toast update in window B without refresh  

### 8. HTML Canvas Analytics (≈45s)

- Open `/analytics`  
- Show bar chart drawn with Canvas 2D API (no chart library)  
- Click **Refresh Chart**  
- Mention category totals under the chart  

### 9. Chrome Extension (≈50s)

- Open extension popup  
- Show Quick Add form  
- Paste User ID from dashboard hint + API key  
- Save an expense → appears on live dashboard via Realtime  

### 10. Android Application (≈60s)

- Show Expo Go QR / emulator  
- Login with same Supabase account  
- List / add / edit / delete  
- Show green success toast  
- Optionally change expense on web → phone updates (Realtime)  

### 11. Desktop Application (≈40s)

- Show Tauri window title **ExpenseIQ AI**  
- Same web UI: login, CRUD, analytics  
- Explain architecture: Rust/Tauri shell + Next.js frontend  

### 12. Downloads Page (≈30s)

- Open `/downloads`  
- Show Android / Desktop / Extension download cards  
- Download the Chrome Extension ZIP as the real artifact  

### 13. Closing Summary (≈30s)

> “ExpenseIQ AI demonstrates full-stack and cross-platform development with a shared Supabase backend — web, Android, desktop, and extension — plus AI assist, Canvas analytics, and Realtime sync.  
> For the final two weeks I propose **ExpenseIQ AI Pro** (see `FINAL_PROJECT_PROPOSAL.md`). Thank you.”

---

## Recording tips

- Use 1080p, clear mic, zoom browser to 110% if needed  
- Avoid showing secrets (`.env`, anon keys in full, passwords)  
- Keep each section concise; cut silence in Loom  
- Pin the Loom link in your submission checklist  

## After recording

- [ ] Upload / share Loom link  
- [ ] Paste URL into `SUBMISSION_CHECKLIST.md`  
- [ ] Confirm video is viewable without login issues  
