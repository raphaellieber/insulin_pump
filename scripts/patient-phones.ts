import assert from "node:assert/strict";
import type { Browser } from "playwright-core";

// Five fictional journeys in a touch browser. Only the public demo is used.
export async function checkPatientPhones(browser: Browser, base: string) {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, locale: "he-IL" });
  page.setDefaultTimeout(8000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (request) => {
    if (request.method() === "POST") errors.push("Unexpected demo submission");
  });
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  const visit = async (path: string, width: number, height: number, zoom = 100) => {
    await page.setViewportSize({ width, height });
    await page.goto(base + path);
    if (zoom !== 100) await page.addStyleTag({ content: "html {font-size:" + zoom + "% !important}" });
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  };
  const inView = (selector: string) =>
    page.waitForFunction((s) => {
      const el = document.querySelector(s);
      const bounds = el?.getBoundingClientRect();
      if (!bounds || !el || !bounds.height) return false;
      return (
        bounds.top >= document.querySelector(".site-header")!.getBoundingClientRect().bottom - 1 &&
        bounds.bottom <= innerHeight &&
        el.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2))
      );
    }, selector);

  try {
    // An older first-time visitor relies on words, large type and the first screen.
    await visit("/", 320, 640, 200);
    await inView('main a[href="/learn"]');
    assert.ok(await page.locator(".menu-trigger span").isVisible());
    await tap("תפריט");
    await inView("#pages a:last-child");
    await page.locator('#pages a[href="/learn"]').tap();
    await page.waitForURL(base + "/learn");
    await inView(".lesson .playback button:first-child");
    await tap("הפעלה עם קול");
    await page.locator('.lesson[data-playing=true]').waitFor();

    // A reader using captions pauses on a topic without the narration moving ahead.
    await visit("/learn", 360, 740);
    await tap("השתקה");
    await tap("הפעלה ללא קול");
    await page.locator(".lesson[data-playing=true]").waitFor();
    await page.locator(".lesson summary").tap();
    await page.locator(".lesson[data-playing=false]").waitFor();
    const chapter = page.locator(".lesson details button").nth(3);
    const title = await chapter.innerText();
    await chapter.tap();
    await page.locator(".lesson h2", { hasText: title }).waitFor();
    assert.ok(await page.locator(".lesson audio").evaluate((el: HTMLAudioElement) => el.paused && el.muted));

    // A young swimmer can read the chosen model's water section and then family information.
    await visit("/compare?topic=water", 390, 844);
    await page.locator("tbody td a").first().tap();
    await inView("#water[open] > summary");
    await page.locator('#water a[href="#kids"]').tap();
    await inView("#kids[open] > summary");

    // A call interrupts the demo halfway through choosing several controls.
    await visit("/questionnaire", 375, 667);
    await tap("מתחילים");
    for (const value of ["low", "flexible", "unknown"]) {
      await page.locator(`main input[value="${value}"]`).check();
      await tap("המשך");
    }
    for (const value of ["phone", "pump"]) await page.locator(`main input[value="${value}"]`).check();
    await page.reload();
    await tap("המשך מהמקום שבו עצרתי");
    assert.deepEqual(
      await page.locator(".survey input:checked").evaluateAll((inputs) => inputs.map((e) => (e as HTMLInputElement).value)),
      ["phone", "pump"],
    );
    await tap("המשך");
    await page.locator("#question-phone").waitFor();

    // Reduced dexterity. Complete the exercise through the large key, one press per step.
    await visit("/pumps/minimed-780g/practice", 360, 720, 150);
    await inView(".mode-picker button");
    await page.locator(".focus-pump").tap();
    const key = page.locator(".practice-key");
    for (let step = 0; step < 10; step++) {
      await inView(".practice-key");
      assert.ok((await key.boundingBox())!.height >= 44);
      await key.tap();
    }
    await page.locator(".brief .note").waitFor();
    await page.locator(".finish-lesson details:first-child summary").tap();
    assert.ok(await page.locator(".finish-lesson details:first-child p").isVisible());
    await page.locator(".meal-comparison summary").tap();
    await page.locator(".meal-comparison input").fill("120");
    const readings = await page.locator(".lesson-pair b").allTextContents();
    assert.ok(parseInt(readings[0]!) < parseInt(readings[1]!));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator(".finish-lesson .btn-main").tap();
    assert.ok(page.url().endsWith("#auto"));
    assert.match(await page.locator(".course-count").innerText(), /1 מתוך 8/);

    // Accelerate the browser's clock, leaving the simulator in real-time playback.
    await page.clock.install();
    await visit("/pumps/tandem-mobi/practice#free", 375, 750);
    const clock = page.locator(".telemetry time");
    await page.locator(".clock-row select").selectOption("1");
    const start = await clock.innerText();
    await page.clock.fastForward(240_000);
    assert.equal(await clock.innerText(), start);
    await page.clock.fastForward(60_000);
    await page.waitForFunction(t => document.querySelector(".telemetry time")?.textContent !== t, start);
    assert.equal(await clock.innerText(), "12:35");
    await tap("עצירת השעון");
    await page.clock.fastForward(300_000);
    assert.equal(await clock.innerText(), "12:35");
    await page.locator(".clock-row select").selectOption("200");
    await tap("הפעלת השעון");
    await page.clock.fastForward(1500);
    await page.locator(".telemetry time", { hasText: "12:40" }).waitFor();
    assert.deepEqual(errors, []);
    console.log("ok   five phone journeys with enlarged text, manual reading, swimming, draft recovery, guided keys, insulin comparison and monitor playback");
  } finally {
    await page.close();
  }
}
