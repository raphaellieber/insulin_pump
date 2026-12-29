// Check the public, database-free pilot with a fresh browser and fictional inputs.
// A working previous release can still return 200 after a deployment failure.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { reviewDigest } from "./review-build.mjs";

const base = new URL(process.argv[2] ?? "https://insulinpump.vercel.app").origin;
const expected = reviewDigest();
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
try {
  const page = await browser.newPage({
    locale: "he-IL",
    viewport: { width: 375, height: 812 },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(15000);
  await page.route("**/*", (route) => {
    const request = route.request();
    return request.method() === "GET" && new URL(request.url()).origin === base
      ? route.continue()
      : route.abort();
  });
  const visit = async (path) => {
    const response = await page.goto(base + path);
    assert.equal(response?.status(), 200, path);
    assert.equal(await page.locator(".feedback-box").count(), 0, "Expected the public examples build");
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const focused = (control) => control.evaluate((element) => element === document.activeElement);
  await visit("/staff/evidence");
  const actual = await page.locator("main bdi.break-all").filter({ hasText: /^[0-9a-f]{64}$/ }).innerText();
  assert.equal(actual, expected, "Public review digest differs from the local checkout");
  console.log("Public review digest matches", expected);
  await visit("/staff/login");
  assert.equal(new URL(page.url()).pathname, "/staff");
  assert.equal(await page.locator("input[type=password]").count(), 0);

  await visit("/carbs");
  const opener = button("כתיבה או הכתבה");
  const dialog = page.locator("dialog");
  for (const [text, expectedFood] of [
    ["כוס אורז וחצי פיתה", /פיתה · 50 גרם/],
    ["100 גרם אורז לבן לא מבושל", /אורז לבן יבש · 100 גרם/],
  ]) {
    await opener.focus();
    await page.keyboard.press("Enter");
    await page.getByLabel("מה אכלתם?").fill(text);
    await button("זיהוי מזונות").click();
    await dialog.locator("button strong").first().waitFor();
    assert.match(await dialog.innerText(), expectedFood);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.ok(await focused(opener));
  }
  await visit("/pumps/minimed-780g/practice#free");
  const sleep = button("כיבוי מסך המשאבה");
  const wake = button("הפעלת מסך המשאבה");
  await sleep.focus();
  await page.keyboard.press("Enter");
  assert.ok(await focused(wake));
  await page.keyboard.press("Enter");
  assert.ok(await focused(sleep));
  console.log("Public access, Hebrew portions, preparation and keyboard focus passed");
} finally {
  await browser.close();
}
