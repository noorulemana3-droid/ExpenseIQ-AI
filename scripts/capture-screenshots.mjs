/**
 * Capture README screenshots from the running local app.
 * Usage: node scripts/capture-screenshots.mjs
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "docs", "screenshots");
const base = process.env.SHOT_BASE || "http://localhost:3000";

fs.mkdirSync(outDir, { recursive: true });

async function shot(page, name, options = {}) {
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: false, ...options });
  console.log("saved", name);
}

async function ensureDashboard(page) {
  const email = `shot_${Date.now()}@expenseiq.demo`;
  const password = "ShotDemo123!";

  await page.goto(`${base}/signup`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("#email", { timeout: 15000 });
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click('button[type="submit"]');

  try {
    await page.waitForURL(/\/(dashboard|login|signup)/, { timeout: 45000 });
  } catch {
    /* continue to login fallback */
  }
  await page.waitForLoadState("networkidle").catch(() => null);
  await page.waitForTimeout(800);

  if (!page.url().includes("/dashboard")) {
    await page.goto(`${base}/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector("#email", { timeout: 15000 });
    await page.fill("#email", email);
    await page.fill("#password", password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/dashboard/, { timeout: 45000 });
    await page.waitForLoadState("networkidle").catch(() => null);
    await page.waitForTimeout(800);
  }

  if (!page.url().includes("/dashboard")) {
    throw new Error(`Could not reach dashboard (at ${page.url()})`);
  }

  return { email, password };
}

async function seedExpenses(page) {
  for (const item of [
    { title: "Pizza Night", amount: "24.50", category: "Food" },
    { title: "Uber Ride", amount: "12.00", category: "Transport" },
    { title: "Headphones", amount: "89.00", category: "Shopping" },
  ]) {
    try {
      await page.goto(`${base}/expenses/new`, {
        waitUntil: "networkidle",
        timeout: 60000,
      });
      await page.waitForSelector("#title", { timeout: 10000 });
      await page.fill("#title", item.title);
      await page.fill("#amount", item.amount);
      await page.selectOption("#category", item.category).catch(() => null);
      await page.click('button[type="submit"]');
      // Server action + client redirect can take a few seconds
      await page.waitForURL(/\/dashboard/, { timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(1500);
      console.log("seeded", item.title, "→", page.url());
    } catch (err) {
      console.warn("seed skip:", item.title, String(err.message || err));
    }
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  // 1) Login
  await page.goto(`${base}/login`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  await shot(page, "login.png");

  // 2) Auth + seed
  await ensureDashboard(page);
  await seedExpenses(page);

  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, "dashboard.png");

  await page.goto(`${base}/analytics`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, "analytics.png");

  await page.goto(`${base}/downloads`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  await shot(page, "downloads.png");

  // 3) Desktop = dashboard viewport
  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot(page, "desktop.png");

  // 4) Android — mobile viewport of dashboard
  const phone = await context.newPage();
  await phone.setViewportSize({ width: 390, height: 844 });
  await phone.goto(`${base}/dashboard`, { waitUntil: "networkidle", timeout: 60000 });
  await phone.waitForTimeout(900);
  await shot(phone, "android.png");
  await phone.close();

  // 5) Extension popup
  const popupPath = path.join(root, "extension", "popup.html");
  const ext = await browser.newPage({
    viewport: { width: 360, height: 640 },
  });
  await ext.goto(`file:///${popupPath.replace(/\\/g, "/")}`, {
    waitUntil: "domcontentloaded",
  });
  await ext.waitForTimeout(500);
  await shot(ext, "extension.png");
  await ext.close();

  await browser.close();
  console.log("done →", outDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
