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
  await page.screenshot({ path: file, ...options });
  console.log("saved", name);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });

  // 1) Login
  await page.goto(`${base}/login`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  await shot(page, "login.png");

  // 2) Sign up → dashboard (needs Confirm email OFF)
  const email = `shot_${Date.now()}@expenseiq.demo`;
  const password = "ShotDemo123!";
  await page.goto(`${base}/signup`, { waitUntil: "networkidle", timeout: 60000 });
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([
    page.waitForURL(/\/dashboard/, { timeout: 45000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);

  if (!page.url().includes("/dashboard")) {
    await page.goto(`${base}/login`, { waitUntil: "networkidle" });
    await page.fill("#email", email);
    await page.fill("#password", password);
    await Promise.all([
      page.waitForURL(/\/dashboard/, { timeout: 45000 }).catch(() => null),
      page.click('button[type="submit"]'),
    ]);
    await page.waitForTimeout(1200);
  }

  // Seed a few expenses for chart/list if form is available
  for (const item of [
    { title: "Pizza Night", amount: "24.50", category: "Food" },
    { title: "Uber Ride", amount: "12.00", category: "Transport" },
    { title: "Headphones", amount: "89.00", category: "Shopping" },
  ]) {
    await page.goto(`${base}/expenses/new`, { waitUntil: "networkidle" }).catch(() => null);
    await page.waitForTimeout(400);
    const title = page.locator("#title, input[name='title']").first();
    if (await title.count()) {
      await title.fill(item.title);
      await page.locator("#amount, input[name='amount']").first().fill(item.amount);
      const cat = page.locator("#category, select[name='category']").first();
      if (await cat.count()) await cat.selectOption(item.category);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(900);
    }
  }

  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1000);
  await shot(page, "dashboard.png");

  await page.goto(`${base}/analytics`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, "analytics.png");

  // 3) Desktop = same dashboard framed (window title feel via full page)
  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot(page, "desktop.png");

  // 4) Android — mobile viewport of dashboard
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  // reuse cookies from authenticated context
  const cookies = await page.context().cookies();
  await phone.context().addCookies(cookies);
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
