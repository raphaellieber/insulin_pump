import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const port = process.env.JOURNEY_PORT || "35481";
const base = "http://127.0.0.1:" + port;
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], {
  env: {
    ...process.env,
    APP_URL: base,
    DEMO_DATA: "on",
    PILOT_LOGIN: "",
    DATABASE_URL: "postgres://localhost:1/unavailable",
  },
  stdio: "ignore",
});
try {
  for (
    let i = 0;
    i < 80 &&
    !(await fetch(base).then(
      (r) => r.ok,
      () => false,
    ));
    i++
  )
    await new Promise((r) => setTimeout(r, 200));
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, locale: "he-IL" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4500);
  const fit = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
  await page.goto(base + "/lab");
  await page.locator(".q-switch button").first().click();
  for (const task of ["meal", "auto", "sport", "sleep", "water", "wear", "phone", "alert", "travel", "change", "power"]) {
    await page.locator(".q-console select").first().selectOption(task);
    for (let n = 0; n < 18 && (await page.locator(".q-card[data-done=true]").count()) < 4; n++) {
      await page.locator(".q-clock button").nth(1).click();
    }
    assert.equal(
      await page.locator(".q-card[data-done=true]").count(),
      4,
      task + " " + (await page.locator(".q-card[data-done=false]").allTextContents()),
    );
  }
  await page.locator(".q-console select").first().selectOption("phone");
  await page.locator(".q-clock button").first().click();
  await page.locator(".q-card[data-done=true]").nth(3).waitFor();
  console.log("ok   11 synchronized demonstrations on four devices");
  await page.locator(".q-switch button").nth(1).click();
  await page.locator(".q-console select").first().selectOption("meal");
  const first = page.locator(".q-card").first();
  await first.locator(".q-response button").first().click();
  await first.locator("[data-glow=true]").click();
  assert.equal(await page.locator(".instrument [data-control=carbs]").count(), 1);
  await page.screenshot({ path: "test-results/lab-wide.png" });
  await page.setViewportSize({ width: 375, height: 800 });
  await fit();
  await page.locator(".q-overview button").first().click();
  await first.locator("[data-control=carbs]").waitFor();
  await page.locator(".q-strip button").nth(2).click();
  await page.locator(".q-strip button").nth(1).click();
  await first.locator("[data-control=carbs]").waitFor();
  await page.locator(".q-clock button").nth(1).click();
  assert.equal(await page.locator(".q-clock time").innerText(), "13:05");
  await page.screenshot({ path: "test-results/lab-phone.png" });
  await page.locator(".q-day select").selectOption("יום משלי");
  await page.locator(".q-stations button").first().click();
  await page.locator(".q-day button").filter({ hasText: "הבא" }).first().click();
  await page.locator(".q-clock button").nth(1).click();
  await page.locator(".q-stations button").first().click();
  await page.locator(".q-stations button").nth(1).click();
  assert.equal(await page.locator(".q-clock time").innerText(), "13:05");
  await page.locator(".q-reflection select").first().selectOption({ index: 1 });
  for (const width of [320, 375, 768, 1280, 1550]) {
    await page.setViewportSize({ width, height: 840 });
    await page.locator(".q-strip button").first().click();
    assert(
      await page.locator(".q-strip").evaluate((el) => el.scrollWidth <= el.clientWidth),
      "all model tabs fit at " + width,
    );
    await fit();
  }
  console.log("ok   per-device state, shared clock, custom day, mobile and desktop");
  await page.setViewportSize({ width: 340, height: 780 });
  for (const [href, target] of [
    ["/lab", "meal"],
    ["/lab?scenario=wear", "wear"],
    ["/lab?scenario=change", "change"],
    ["/israel#support", "support"],
    ["/israel#returns", "returns"],
  ] as const) {
    await page.goto(base + "/start");
    const faq = page.locator(`main details:has(a[href="${href}"])`);
    await faq.locator("summary").click();
    await fit();
    await faq.locator("a").click();
    if (target === "support" || target === "returns") {
      await page.locator("#" + target).waitFor();
      if (target === "returns") await page.locator('#returns a[href*=".pdf"]').first().waitFor();
      else assert.equal(await page.locator('main a[href^="tel:"]').count(), 4);
    } else {
      await page.locator(`.q-console select:has(option[value="${target}"]:checked)`).waitFor();
    }
    await fit();
  }
  console.log("ok   daily life answers open the matching exercises, support numbers and return forms");
  for (const path of ["/start", "/israel", "/family", "/visit", "/staff/evidence", "/carbs/practice"]) {
    await page.goto(base + path);
    await page.locator("main h1").first().waitFor();
    await fit();
    if (path === "/staff/evidence") {
      const verified = page.locator('a[href="/staff/evidence?filter=verified"]');
      const count = Number(await verified.locator("b").innerText());
      assert(count > 0);
      await verified.click();
      await page.locator('a[href="/staff/evidence?filter=verified"][aria-current=page]').waitFor();
      assert.equal(await page.locator("main details article").count(), count);
      await page.getByRole("link", { name: "דף החלטות לצוות", exact: true }).click();
      const target = page.locator('a[href$="discussion=target"]');
      await target.waitFor();
      await fit();
      await target.click();
      await page.locator("main details[open] article").first().waitFor();
      assert.equal(await page.locator("main details article").count(), 6);
      await fit();
    }
    if (path === "/start") await page.locator("main select").first().selectOption({ index: 1 });
    if (path === "/family") {
      await page.locator("main select").first().selectOption({ index: 1 });
      await page.getByRole("button", { name: "מי שמלווה אותי", exact: true }).click();
      await page.locator("main select").first().selectOption({ index: 3 });
      await page.getByRole("button", { name: "משווים תשובות" }).click();
      await page.getByText("כדאי לדבר על ההבדל").first().waitFor();
    }
    if (path === "/visit") {
      await page.locator("main select").first().selectOption({ index: 2 });
      await page.locator("main input").first().check();
      await page.emulateMedia({ media: "print" });
      await page
        .locator("main p")
        .filter({ hasText: /הכרחי לי/ })
        .last()
        .waitFor();
      await page
        .locator("main p")
        .filter({ hasText: /נוח לי/ })
        .last()
        .waitFor();
      await page.emulateMedia({ media: "screen" });
    }
  }
  console.log("ok   family comparison, visit print, evidence and phone layout");
  assert.deepEqual(errors, []);
} finally {
  server.kill();
  await browser.close();
}
