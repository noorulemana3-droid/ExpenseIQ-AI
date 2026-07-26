# AI Expense Tracker — Quick Add (Chrome Extension)

Manifest V3 toolbar popup that creates expenses through the Next.js API.

## Test in Chrome (Loom demo)

1. Make sure the web app is running: `npm run dev` → http://localhost:3000  
2. Sign in to the web app and open **Dashboard**  
3. Click **Copy User ID** under “Chrome extension setup”  
4. Open `chrome://extensions`  
5. Enable **Developer mode**  
6. Click **Load unpacked**  
7. Select this folder: `extension/`  
8. Pin **AI Expense Tracker - Quick Add**  
9. Open the popup → expand **Extension settings**  
   - API Base URL: `http://localhost:3000`  
   - Extension API Key: `expense-tracker-extension-dev` (must match `.env` `EXTENSION_API_KEY`)  
   - User ID: paste from the dashboard  
   - Click **Save settings**  
10. Add an expense (title, amount, category) → **Save Expense**  
11. Keep the dashboard open — the new row should appear live (Realtime)

## Files

| File | Role |
|------|------|
| `manifest.json` | MV3 config, popup, icons, host permissions |
| `popup.html` / `popup.css` / `popup.js` | UI + form logic (runnable) |
| `popup.ts` | Typed source for the same popup logic |
| `background.js` / `background.ts` | Service worker defaults |
| `icons/` | Toolbar icons |

## API

`POST http://localhost:3000/api/expenses`  
Headers: `Content-Type: application/json`, `x-extension-key: <EXTENSION_API_KEY>`  
Body: `{ title, amount, category, notes?, userId }`
