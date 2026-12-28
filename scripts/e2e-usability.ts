/** After npm run build, run npx tsx scripts/e2e-usability.ts. Synthetic observations only. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, type Page } from "playwright-core";

const password = /DEMO_PASSWORD = "(.+?)"/.exec(readFileSync("src/lib/db/seed.ts", "utf8"))![1]!;
const data = mkdtempSync(path.join(tmpdir(), "usability-fixtures-"));
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
const port = process.env.USABILITY_PORT || "3392";
const base = "http://localhost:" + port;
const shots = "test-results/usability";
mkdirSync(shots, { recursive: true });
const errors: string[] = [];

async function phone() {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true, locale: "he-IL" });
  page.on("pageerror", err => errors.push(err.message));
  page.setDefaultTimeout(20000);
  return page;
}
async function fits(page: Page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
}
async function openSession(page: Page) {
  await page.getByRole("button", { name: /תיעוד מפגש/ }).click();
  await page.locator(".observation-options").first().waitFor();
}
async function saveSuccesses(page: Page) {
  for (const input of await page.locator('.usability input[value="pass"]').all()) await input.check();
  await page.getByRole("button", { name: "שמירת המפגש" }).click();
}
async function login(name: string) {
  const page = await phone();
  await page.goto(base + "/staff/usability");
  await page.waitForURL(base + "/staff/login");
  await page.fill("[name=username]", name);
  await page.fill("[name=password]", password);
  await page.locator("main form button").click();
  await page.waitForURL(base + "/staff");
  await page.getByRole("link", { name: "בדיקת שימושיות" }).click();
  await page.locator(".usability").waitFor();
  return page;
}
async function pilot() {
  const page = await phone();
  page.on("request", req => { if (req.method() === "POST") errors.push("unexpected POST"); });
  await page.goto(base + "/staff/usability");
  await openSession(page);
  assert.equal(await page.locator(".feedback-box:visible").count(), 0);
  assert.equal(await page.locator(".usability textarea,.usability input[type=text]").count(), 0);
  await page.getByRole("button", { name: "שמירת המפגש" }).click();
  assert(await page.locator(".usability form:invalid").count());
  await page.locator('[name=task-0][value=pass]').check();
  await page.locator(".usability input[type=number]").fill("181");
  await page.getByText(/חריגה ממגבלת/).waitFor();
  await page.locator('[name=task-1][value=hint]').check();
  await page.locator(".usability select").selectOption("water");
  await fits(page);
  await page.screenshot({ path: shots + "/entry.png", fullPage: true });
  await page.locator('[name=task-2][value=missing]').check();
  for (let i = 3; i < 6; i++) await page.locator('[name=task-' + i + '][value=pass]').check();
  await page.getByRole("button", { name: "שמירת המפגש" }).click();
  await page.getByText("מפגש 1 נשמר.").waitFor();
  await page.reload();
  await page.getByText("הזמן נגמר", { exact: true }).waitFor();
  await page.getByText("בלבול בין עמידות במים לשחייה", { exact: true }).waitFor();
  await fits(page);
  for (let i = 2; i <= 5; i++) {
    await openSession(page);
    await saveSuccesses(page);
    await page.getByText("מפגש " + i + " נשמר.").waitFor();
  }
  await openSession(page);
  assert.equal(await page.locator(".observation-options").count(), 1);
  await saveSuccesses(page);
  await page.locator("h2 .tag").filter({ hasText: /^עבר$/ }).waitFor();
  await page.screenshot({ path: shots + "/summary.png", fullPage: true });
  await page.getByText(/מפגש 2 ·/).click();
  await page.getByRole("button", { name: "עריכת מפגש 2" }).click();
  await page.locator('[name=task-1][value=hint]').check();
  await page.locator(".usability select").selectOption("water");
  await page.getByRole("button", { name: "שמירת המפגש" }).click();
  await page.locator("h2 .tag").filter({ hasText: "לא עבר" }).waitFor();
  await page.getByText(/השוואה ושחייה · 2 מתוך 5/).waitFor();
  page.on("dialog", d => void d.accept());
  await page.getByRole("button", { name: "סבב חדש" }).click();
  await openSession(page);
  await page.locator('[name=task-2][value=stop]').check();
  await page.locator(".usability select").selectOption("pump");
  await page.getByRole("button", { name: "שמירה והשהיית הסבב" }).click();
  await page.locator("h2 .tag").filter({ hasText: "הסבב נעצר" }).waitFor();
  await page.reload();
  await page.getByText("חשבו שההדגמה הפעילה משאבה", { exact: true }).waitFor();
  await fits(page);
  await page.setViewportSize({ width: 1220, height: 920 });
  await page.screenshot({ path: shots + "/stop.png" });
  await page.close();
  console.log("ok   mobile demo, validation, scoring, replacement, correction, safety stop and no network writes");
}

async function accounts() {
  const staff = await login("dana");
  const peer = await login("yoav");
  await openSession(staff);
  await openSession(peer);
  await saveSuccesses(staff);
  await staff.getByText("מפגש 1 נשמר.").waitFor();
  await saveSuccesses(peer);
  await peer.getByText(/התוצאות השתנו במקביל/).waitFor();
  await peer.reload();
  await peer.getByRole("button", { name: "תיעוד מפגש 2" }).waitFor();
  await openSession(peer);
  await saveSuccesses(peer);
  await peer.getByText("מפגש 2 נשמר.").waitFor();
  await staff.reload();
  await staff.getByRole("button", { name: "תיעוד מפגש 3" }).waitFor();
  const other = await login("samar");
  await other.getByRole("button", { name: "תיעוד מפגש 1" }).waitFor();
  await fits(other);
  console.log("ok   login, shared clinic results, concurrent saves and clinic separation");
}

try {
  for (const demo of [true, false]) {
    const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
      env: { ...process.env, APP_URL: base, PILOT_LOGIN: demo ? "" : "required", DEMO_DATA: "on",
        DATA_DIR: data, DATABASE_URL: "", POSTGRES_URL: "" },
      stdio: ["ignore", "ignore", "inherit"],
    });
    try {
      for (let i = 0; i < 60 && !(await fetch(base).then(r => r.ok, () => false)); i++)
        await new Promise(r => setTimeout(r, 250));
      assert.equal(server.exitCode, null);
      if (demo) await pilot();
      else await accounts();
    } finally {
      if (server.exitCode == null) {
        server.kill();
        await new Promise(r => server.once("exit", r));
      }
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
