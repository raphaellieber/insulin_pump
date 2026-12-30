// Run after npm run check. Exercise rendered controls rather than advancing the walkthrough snapshots.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { lessons } from "../src/lib/staff-curriculum";
import { PUMPS } from "../src/lib/pumps";

const port = process.env.E2E_STAFF_PORT || "3337";
const base = "http://127.0.0.1:" + port;
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port, "-H", "127.0.0.1"], {
  env: {
    ...process.env,
    APP_URL: base,
    PILOT_LOGIN: "",
    DEMO_DATA: "on",
    DATABASE_URL: "postgres://localhost:1/unavailable",
    POSTGRES_URL: "",
  },
  stdio: ["ignore", "ignore", "inherit"],
});

try {
  for (let i = 0; i < 60; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (server.exitCode !== null) throw Error("Staff test server exited");
    if (
      await fetch(base)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    if (i === 59) throw Error("Staff test server did not start");
  }
  for (const { id } of PUMPS) {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "/staff/knowledge/" + id);
    const lab = page.locator(".staff-desk .staff-lab");
    const device = lab.locator(".instrument");
    await device.waitFor();
    assert.equal(await device.getAttribute("data-pump"), id);
    const seen = new Set<string>();
    async function run() {
      const choices = page.locator(".case-answers button");
      if (await choices.count()) {
        const safety = (await choices.count()) === 3;
        if (safety) assert.equal(await lab.count(), 0);
        for (let i = 0; i < (await choices.count()); i++) {
          await choices.nth(i).evaluate((el: HTMLElement) => el.click());
          if (await page.locator(".case-reason[data-correct=true]").count()) break;
          if (safety) assert.equal(await lab.count(), 0);
        }
        await page.locator(".case-reason[data-correct=true]").waitFor();
      }
      await device.waitFor();
      const topic = (await lab.getAttribute("data-topic"))!;
      const label = id + " / " + topic;
      assert(!seen.has(topic), label);
      seen.add(topic);
      // Use the same DOM events for every path. Physical hit targets are sampled by e2e-pilot.
      const path: string[] = [];
      while ((await lab.getAttribute("data-complete")) !== "true") {
        const next = device.locator("[data-glow=true]");
        assert.equal(await next.count(), 1, label + " after " + path.join(" "));
        const key = await next.getAttribute("data-control");
        assert(key && path.length < 32, label + " after " + path.join(" "));
        path.push(key);
        await next.evaluate((el: HTMLElement) => el.click());
      }
      await lab
        .locator(".lab-switch button")
        .last()
        .evaluate((el: HTMLElement) => el.click());
      assert.equal(await lab.getAttribute("data-complete"), "false", label);
      for (const key of path) {
        const control = device.locator('[data-control="' + key + '"]');
        assert.equal(await control.count(), 1, label + " / " + key);
        await control.evaluate((el: HTMLElement) => el.click());
      }
      assert.equal(await lab.getAttribute("data-complete"), "true", label + " / " + path.join(" "));
      assert.deepEqual(errors, [], label);
    }
    for (const topic of [...lessons.map((l) => l.id), "safety-low", "case-1"]) {
      await page.evaluate((name) => {
        location.hash = name;
      }, topic);
      await page.locator('.chapter-sheet[data-lesson="' + topic + '"]').waitFor();
      await run();
      assert(seen.has(topic), topic);
      if (topic === "safety-low" || topic === "case-1") {
        const buttons = page.locator(".unit-index button");
        for (let i = 1; i < (await buttons.count()); i++) {
          // The URL change can precede the lesson render. Wait for the selected
          // case before counting choices or checking its safety gate.
          await buttons.nth(i).evaluate((el: HTMLElement) => el.click());
          await page.locator(`.unit-index button:nth-child(${i + 1})[aria-current="step"]`).waitFor();
          await run();
        }
      }
    }
    console.log(id, seen.size, "guided and independent exercises");
    // Clock, sensor, phone and reset controls exist only here since they left the patient simulator.
    await page.goto(base + "/staff/knowledge/" + id);
    await lab.locator(".mode-picker button, .practice-mode button").last().click();
    const free = lab.locator(".staff-free");
    const bench = free.locator(".bench");
    const hit = (key: string) => bench.locator(`[data-control="${key}"]`).click();
    await free.getByRole("button", { name: "אין נתונים", exact: true }).click();
    // Omnipod reports missing readings after more than an hour, the others earlier.
    for (let i = 0; i < 3; i++) await free.locator("[data-minutes='30']").click();
    assert.match(await bench.locator(".bench-state").innerText(), /90 דק׳ ללא חיישן/);
    await bench.locator(".bench-alert").waitFor();
    if (id === "tandem-mobi") {
      await hit("notifications");
      const notice = bench.locator(".mobi-notice").first();
      await notice.scrollIntoViewIfNeeded();
      const box = (await notice.boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 6 });
      await page.mouse.up();
      assert.equal(await notice.getAttribute("data-reveal"), "true");
      await hit("item-0");
      await hit("home");
    } else await bench.locator(".bench-alert").click();
    await free.getByRole("button", { name: "נתונים חוזרים", exact: true }).click();
    assert.match(await bench.locator(".bench-state").innerText(), /חיישן מחובר/);
    if (id === "tandem-mobi") {
      await hit("bolus");
      await free.getByLabel("הטלפון זמין").uncheck();
      assert.equal(await bench.locator('[data-control="bolus"]').count(), 0);
      await free.getByLabel("הטלפון זמין").check();
      await hit("bolus");
      await hit("back");
    }
    await free.getByRole("button", { name: "איפוס ההדגמה" }).click();
    assert.equal(await bench.locator(".bench-alert").count(), 0);
    assert.deepEqual(errors, []);
    console.log(id, "sensor gap, alerts, phone and reset");
    await page.close();
  }
} finally {
  server.kill();
  await browser.close();
}
