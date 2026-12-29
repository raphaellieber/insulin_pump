// Walks through the whole process in a real browser, against a production build and a throwaway database.
// Usage: npm run build && npm run e2e
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, type Page } from "playwright-core";
import { SCENE_IDS, TOPICS } from "../src/lib/guide-types";
import { GUIDES } from "../src/lib/guides";
import { SCENES } from "../src/lib/lesson";
import { practice, tasks } from "../src/lib/practice";
import { PUMPS } from "../src/lib/pumps";
import { simulatorGuide } from "../src/lib/simulator-guide";

const PORT = Number(process.env.E2E_ACCOUNT_PORT || 3187);
const BASE = `http://localhost:${PORT}`;
const data = mkdtempSync(path.join(tmpdir(), "pump-e2e-"));
const shots = process.env.SHOTS || path.join("test-results", "shots");
mkdirSync(shots, { recursive: true });
const password = /DEMO_PASSWORD = "(.+?)"/.exec(readFileSync("src/lib/db/seed.ts", "utf8"))![1]!;

const failures: string[] = [];
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
  if (!ok) failures.push(name);
};

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: { ...process.env, PILOT_LOGIN: "required", DATA_DIR: data, DATABASE_URL: "", POSTGRES_URL: "", APP_URL: BASE },
  stdio: ["ignore", "ignore", "inherit"],
});
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });

async function noOverflow(page: Page, name: string) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${name}: no sideways scrolling`, extra <= 0);
}
async function signIn(page: Page, username: string, pass = password) {
  await page.goto(`${BASE}/staff/login`);
  await page.fill("[name=username]", username);
  await page.fill("[name=password]", pass);
  await page.click("main form button");
}
async function birth(page: Page, d: string, m: string, y: string) {
  await page.fill("[name=day]", d);
  await page.fill("[name=month]", m);
  await page.fill("[name=year]", y);
}

try {
  for (
    let i = 0;
    i < 60 &&
    !(await fetch(BASE).then(
      (r) => r.ok,
      () => false,
    ));
    i++
  )
    await new Promise((r) => setTimeout(r, 250));
  const errors: string[] = [];
  const staffContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "he-IL" });
  const phoneContext = await browser.newContext({
    viewport: { width: 375, height: 760 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: "he-IL",
  });
  const staff = await staffContext.newPage();
  const phone = await phoneContext.newPage();
  for (const p of [staff, phone]) {
    p.setDefaultTimeout(10_000);
    p.on("pageerror", (e) => errors.push(e.message));
  }

  // Check the illustrated guide on desktop and via the collapsed phone navigation.
  await staff.goto(BASE);
  await noOverflow(staff, "desktop home");
  await staff
    .locator("main img")
    .first()
    .evaluate((img: HTMLImageElement) => img.decode());
  await staff.screenshot({ path: path.join(shots, "d-home.png"), fullPage: true });
  for (const width of [320, 768, 820, 1041, 1440]) {
    await staff.setViewportSize({ width, height: 900 });
    await noOverflow(staff, "home " + width);
    check(
      "home heading fits " + width,
      await staff.locator("h1").evaluate((heading) => {
        const { left, right } = heading.getBoundingClientRect();
        return left >= 0 && right <= window.innerWidth;
      }),
    );
  }
  await staff.setViewportSize({ width: 1280, height: 900 });
  await staff.locator("main a[href='/pumps']").first().click();
  await staff.waitForURL("**/pumps");
  check("directory offers all practice links", (await staff.locator("main a[href$='/practice']").count()) === PUMPS.length);
  await noOverflow(staff, "directory");
  await staff.goBack();
  check(
    "card and pumps show their heights",
    (await staff.locator(".lineup [data-dimension=height] text").allTextContents()).join(",") ===
      [54, ...PUMPS.map((p) => p.mm.h)].join(","),
  );
  await staff.locator(".lineup a").first().click();
  await staff.waitForURL("**/pumps/omnipod-5");

  const swap = (page: Page) => page.locator(".view-switch a").click();
  await swap(staff);
  await staff.waitForURL("**/pilot/staff/omnipod-5");
  await staff.locator(".view-switch[data-staff=true]").waitFor();
  check(
    "signed-out pilot opens the same system without clinic data",
    (await staff.getByRole("heading", { name: "SmartAdjust" }).isVisible()) && !(await staff.locator(".staff-nav").count()),
  );
  await swap(staff);
  await staff.waitForURL("**/pumps/omnipod-5");
  await phone.goto(BASE);
  await swap(phone);
  await phone.waitForURL("**/pilot/staff");
  await noOverflow(phone, "pilot staff directory");
  await phone.screenshot({ path: path.join(shots, "m-pilot.png") });
  await phone.locator("main nav a[href='/pilot/staff/compare']").click();
  await phone.waitForURL("**/pilot/staff/compare");
  await noOverflow(phone, "pilot comparison");
  await swap(phone);
  await phone.waitForURL("**/compare");
  await phone.getByRole("heading", { name: "השוואה בין המשאבות", exact: true }).waitFor();
  check("one tap returns to the patient comparison", (await phone.locator(".view-switch span").innerText()) === "מטופלים");
  await phone.goto(BASE);
  const toggleMenu = phone.getByRole("button", { name: "תפריט", exact: true, expanded: false });
  await toggleMenu.click();
  await phone.keyboard.press("Escape");
  check("menu returns focus on Escape", await toggleMenu.evaluate((button) => document.activeElement === button));
  await toggleMenu.click();
  await phone.getByRole("link", { name: "איך זה עובד", exact: true }).click();
  await phone.waitForURL("**/learn");
  check("menu closes after navigation", await phone.getByRole("button", { name: "תפריט", exact: true, expanded: false }).isVisible());
  const chapters = phone.locator(".lesson [role=group] button");
  await phone.getByRole("button", { name: "השתקה", exact: true }).click();
  check("muting before playback updates the start button", await phone.getByRole("button", { name: "הפעלה ללא קול" }).isVisible());
  await phone.getByRole("button", { name: "הפעלת קול", exact: true }).click();
  await chapters.last().click();
  check("last chapter selected", await phone.getByText("חלק 7 מתוך 7").isVisible());
  await phone.getByRole("button", { name: "הקודם" }).click();
  check("previous chapter selected", await phone.getByText("חלק 6 מתוך 7").isVisible());

  // Decode each real recording and let the player advance through the whole lesson.
  await chapters.first().click();
  await phone.locator(".lesson audio").evaluate((audio: HTMLAudioElement) => {
    audio.muted = true;
    audio.defaultPlaybackRate = audio.playbackRate = 8;
  });
  await phone.locator(".lesson button.btn-main").click();
  for (const scene of SCENES) {
    await phone.waitForFunction((src) => {
      const audio = document.querySelector<HTMLAudioElement>(".lesson audio");
      return audio?.currentSrc.endsWith(src) && !audio.paused && audio.currentTime > 0;
    }, `/audio/${scene.id}.mp3`);
  }
  await phone.waitForFunction(() => document.querySelector<HTMLAudioElement>(".lesson audio")?.ended);
  check("narration finishes on the last chapter", (await chapters.last().getAttribute("aria-current")) === "step");
  await phone.getByRole("button", { name: "שוב", exact: true }).click();
  await phone.locator(".lesson[data-playing=true][data-started=true]").waitFor();
  check("replay restarts the illustration", (await chapters.first().getAttribute("aria-current")) === "step");
  await phone.locator(".lesson .playback button").first().click();

  await phone.locator('main a[href="/compare"]').click();
  await phone.waitForURL("**/compare");
  await phone.getByRole("button", { name: "משאבות (4)" }).click();
  const models = phone.locator("fieldset").getByRole("checkbox");
  for (let i = 0; i < 3; i++) await models.nth(i).uncheck();
  check("at least one model stays selected", await models.last().isDisabled());
  check("comparison hides unselected models", (await phone.getByRole("row").first().getByRole("cell").count()) === 1);
  await models.first().check();
  check("models can be restored", (await phone.getByRole("row").first().getByRole("cell").count()) === 2);

  await phone.getByRole("button", { name: "סיום הבחירה" }).click();
  check(
    "done restores focus to the phone model picker",
    await phone.getByRole("button", { name: "בחירת משאבות (2)" }).evaluate((button) => document.activeElement === button),
  );
  await phone.goto(BASE + "/learn");
  await phone.locator("main summary").filter({ hasText: "מקלחת, בריכה וים" }).click();
  await phone.locator('a[href="/compare?topic=water"]').click();
  await phone.waitForURL("**/compare?topic=water");
  await phone.getByRole("rowheader", { name: "שחייה ומים" }).waitFor();
  await phone.getByRole("button", { name: "הצגת כל המשאבות" }).click();
  await phone.reload();
  check("water link retains all four models on reload", (await phone.getByRole("cell").count()) === 4);
  await phone.locator("main select").selectOption("all");
  check("all comparison facts are still accessible", (await phone.getByRole("rowheader").count()) === 13);

  // Keep the model names (desktop) or current topic (stacked mobile rows) in view.
  for (const page of [staff, phone]) {
    await page.goto(BASE + "/compare");
    await page
      .locator("tbody tr")
      .nth(3)
      .evaluate((row) => window.scrollBy({ top: row.getBoundingClientRect().top, behavior: "instant" }));
    const header = page === staff ? page.getByRole("columnheader").first() : page.getByRole("rowheader").nth(3);
    const pinned = await header.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const nav = document.querySelector(".site-header")!.getBoundingClientRect();
      return (
        Math.abs(nav.top) <= 1 &&
        Math.abs(rect.top - nav.bottom) <= 1 &&
        el.contains(document.elementFromPoint(rect.x + 10, rect.y + 10))
      );
    });
    check(page === staff ? "pump names stay visible" : "current topic stays visible", pinned);
    await page.screenshot({ path: path.join(shots, page === staff ? "d-sticky.png" : "m-sticky.png") });
  }

  const picker = staff.getByRole("button", { name: "משאבות (4)" });
  await picker.click();
  await staff.locator("fieldset").getByRole("checkbox").first().uncheck();
  check("pinned picker filters columns", (await staff.getByRole("columnheader").count()) === 3);
  await staff.keyboard.press("Escape");
  check(
    "picker closes on Escape",
    (await staff.getByRole("button", { name: "משאבות (3)" }).getAttribute("aria-expanded")) === "false",
  );

  // Public pages on a phone
  for (const [route, name] of [
    ["/", "home"],
    ["/learn", "learn"],
    ["/compare", "compare"],
  ] as const) {
    await phone.goto(BASE + route);
    await noOverflow(phone, name);
    await phone.screenshot({ path: path.join(shots, `m-${name}.png`), fullPage: true });
  }
  // Each pump's own page, side by side: every topic opens and each chapter advances.
  await Promise.all(
    PUMPS.map(async (pump) => {
      const guide = GUIDES[pump.id];
      const context = await browser.newContext({
        viewport: { width: 375, height: 760 },
        isMobile: true,
        hasTouch: true,
        locale: "he-IL",
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(e.message));
      await page.clock.install();
      await page.goto(`${BASE}/pumps/${pump.id}`);
      await page.screenshot({ path: path.join(shots, `m-${pump.id}.png`), fullPage: true });
      check(`${pump.id}: both views in the size drawing`, (await page.locator(".lineup svg").count()) === 2);
      const topics = page.locator("section[aria-labelledby=life] details");
      check(`${pump.id}: all topics`, (await topics.count()) === Object.keys(TOPICS).length);
      for (const topic of await topics.all()) await topic.locator("summary").click();
      check(`${pump.id}: topics open`, await page.getByText(guide.topics.backup.more[0]!).isVisible());
      await noOverflow(page, `${pump.id} with topics open`);

      await page.locator(".lesson button.btn-main").click();
      for (const id of SCENE_IDS) {
        await page.locator(".lesson h2", { hasText: guide.scenes[id].title }).waitFor();
        if (id === "meal" || id === "auto") {
          await page.locator('.screen-film [data-pump="' + pump.id + '"]').waitFor();
        }
        const audio = page.locator(".lesson audio");
        if (await audio.count()) {
          await page.waitForFunction((id) => {
            const el = document.querySelector<HTMLAudioElement>(".lesson audio");
            return el && !el.paused && el.currentSrc.includes("/" + id + ".mp3");
          }, id);
          check(
            `${pump.id}: ${id} has a playable recording`,
            await audio.evaluate(
              (el: HTMLAudioElement, src) => new URL(el.src).pathname.endsWith(src) && !el.error && !el.paused,
              `/audio/${pump.id}/${id}.mp3`,
            ),
          );
          await audio.dispatchEvent("ended");
        } else await page.clock.fastForward(30_000);
      }
      await page.locator(".lesson[data-playing=false]").waitFor();
      check(
        `${pump.id}: story ends on its last scene`,
        (await page.locator(".lesson [aria-current=step]").getAttribute("title")) === guide.scenes.power.title,
      );
      if (pump.id === "omnipod-5") {
        await page.locator(".lesson audio").dispatchEvent("error");
        await page.locator(".lesson [role=group] button").nth(1).click();
        const play = page.locator(".lesson .playback button").first();
        const caption = page.locator(".film-caption strong");
        await play.click();
        await page.clock.fastForward(4000);
        await caption.filter({ hasText: "פחמימות לדוגמה" }).waitFor();
        await play.click();
        await page.clock.fastForward(15000);
        check("silent lesson stays paused", (await caption.innerText()) === "פחמימות לדוגמה");
        await play.click();
        await page.clock.fastForward(4000);
        await caption.filter({ hasText: "בדיקת ההצעה" }).waitFor();
        await page.clock.fastForward(4000);
        await page.locator(".lesson h2", { hasText: guide.scenes.auto.title }).waitFor();
        check("silent lesson resumes at the same cue and advances", true);
      }
      await context.close();
    }),
  );
  // A comment about the site, from the box at the end of every page
  await phone.goto(`${BASE}/compare`);
  const box = phone.locator("aside details");
  const tab = box.locator("summary");
  check(
    "mobile feedback follows the content without covering it",
    await tab.evaluate((el) => el.getBoundingClientRect().top >= document.querySelector("main")!.getBoundingClientRect().bottom),
  );
  await tab.click();
  await box.locator("textarea").fill("בדיקה");
  await phone.keyboard.press("Escape");
  check("feedback closes with Escape", !(await box.locator("textarea").isVisible()));
  await tab.click();
  check("draft retained after closing feedback", (await box.locator("textarea").inputValue()) === "בדיקה");
  await noOverflow(phone, "comment box");
  await box.scrollIntoViewIfNeeded();
  await phone.screenshot({ path: path.join(shots, "m-feedback.png") });
  await box.locator("textarea").fill("הערה לדוגמה ".repeat(1666)); // close to the 20,000 character limit
  await box.getByRole("button", { name: "שליחה" }).click();
  check(
    "a long comment is saved",
    // This first write also creates, migrates and seeds the disposable PGlite database.
    await box
      .getByRole("status")
      .waitFor({ timeout: 30_000 })
      .then(
        () => true,
        () => false,
      ),
  );
  await box.getByRole("button", { name: "הערה נוספת" }).click();
  check("another comment can be written", (await box.locator("textarea").inputValue()) === "");
  await phone.goto(`${BASE}/learn`);
  check("the comment box is on another page, closed", (await box.count()) === 1 && (await box.getAttribute("open")) === null);

  await phone.goto(`${BASE}/questionnaire`);
  await noOverflow(phone, "questionnaire entry");
  await phone.screenshot({ path: path.join(shots, "m-entry.png"), fullPage: true });

  for (const path of ["/questionnaire/open", "/questionnaire", "/questionnaire/done"]) {
    await phone.goto(BASE + path);
    await phone.waitForURL("**/patient/login");
    check(
      path + " is protected",
      (await phone.locator("input[name=username]").isVisible()) && !(await phone.locator(".choice").count()),
    );
  }
  await phone.goto(BASE + "/staff/knowledge/compare");
  await phone.waitForURL("**/staff/login");
  await phone.goto(BASE + "/pumps");
  await noOverflow(phone, "pump directory");
  check("directory links directly to each live simulator", (await phone.locator("a.model-simulator").count()) === PUMPS.length);
  for (const p of PUMPS) {
    await phone.setViewportSize({ width: 320, height: 640 });
    await phone.goto(BASE + "/pumps/" + p.id + "/practice");
    const modes = phone.locator(".mode-picker button");
    check("three modes at entry " + p.id, (await modes.count()) === 3);
    await noOverflow(phone, "mode picker " + p.id);
    await phone.screenshot({ path: path.join(shots, p.id + "-training.png"), fullPage: true, scale: "css" });
    await phone.locator(".focus-pump").click();
    await phone.waitForFunction(() =>
      [".lab-copy > .tip", "button[data-glow=true]"].every((selector) => {
        const box = document.querySelector(selector)?.getBoundingClientRect();
        return (
          box && box.top >= document.querySelector(".site-header")!.getBoundingClientRect().bottom - 1 && box.bottom <= innerHeight
        );
      }),
    );
    await phone.setViewportSize({ width: 375, height: 760 });
    await noOverflow(phone, "practice " + p.id);
    const mini = p.id === "minimed-780g";
    const bench = phone.locator(".bench");
    const hit = async (key: string) => {
      const button = bench.locator(mini ? ".key-" + key : '[data-control="' + key + '"]');
      await button.click();
    };
    const meal = mini
      ? ["select", "select", "select", "select", "up", "up", "up", "select", "select", "select"]
      : ["bolus", "carbs", "3", "6", "accept", "review", "confirm"];
    const flows = {
      meal,
      sport: mini
        ? ["select", "up", "select", "select", "select"]
        : p.tubeless
          ? ["menu", "exercise", "start", "confirm"]
          : p.needsPhone
            ? ["activity", "exercise"]
            : ["menu", "activity", "exercise", "start"],
      sleep: mini
        ? ["select", "up", "select"]
        : p.tubeless
          ? ["basal"]
          : p.needsPhone
            ? ["activity", "sleep"]
            : ["menu", "activity", "sleep", "start"],
      auto: ["graph"],
    };
    await hit(meal[0]!);
    await modes.last().click();
    await phone.getByRole("button", { name: "עצירת השעון" }).click();
    await phone.locator(".sim-jump button").nth(1).click();
    check("jump to device " + p.id, await bench.locator(".instrument").evaluate(el => {
      const top = el.getBoundingClientRect().top;
      return top >= document.querySelector(".sim-jump")!.getBoundingClientRect().bottom - 1 && top < innerHeight;
    }));
    await phone.locator(".sim-jump button").first().click();
    await phone.locator(".history-strip").click();
    await phone.getByRole("button", { name: "חזרה לעכשיו" }).click();
    await phone.getByRole("button", { name: "שמירת נקודת חזרה" }).click();
    const savedTime = await phone.locator(".telemetry time").innerText();
    await phone.locator("[data-minutes='30']").click();
    await phone.locator(".sim-checkpoint button").last().click();
    check("checkpoint restores the clock " + p.id, (await phone.locator(".telemetry time").innerText()) === savedTime);
    await modes.first().click();
    check("lesson resumes on the same step " + p.id, (await bench.locator('[data-glow=true]').getAttribute("data-control")) === meal[1]);
    await phone.getByRole("button", { name: "צעד אחורה" }).click();
    check("can undo a step " + p.id, (await bench.locator('[data-glow=true]').getAttribute("data-control")) === meal[0]);
    for (const task of ["meal", "sport", "sleep", "auto"] as const) {
      await phone.locator(".practice-options summary").click();
      await phone.getByRole("button", { name: tasks[task], exact: true }).click();
      for (const key of flows[task]) {
        const target = bench.locator('button[data-glow="true"]');
        if ((await target.count()) !== 1) throw Error(p.id + " " + task + " missing cue for " + key);
        await hit(key);
      }
      if (task === "auto") {
        await phone.getByRole("button", { name: "אין נתונים", exact: true }).click();
        const graphReading = bench.locator(".mini-graph small, .inspect-graph strong");
        check("guided graph loses current value " + p.id, (await graphReading.innerText()).includes("—"));
        await phone.getByRole("button", { name: "נתונים חוזרים" }).click();
        check(
          "guided graph resumes after a gap " + p.id,
          !(await graphReading.innerText()).includes("—") && (await bench.locator(".trace [data-series]").count()) === 2,
        );
      }
      await phone.locator(".brief").getByText("התרגול הושלם").waitFor();
      check("device controls " + p.id + " " + task, true);
    }
    for (const topic of ["water", "wear", "change", "power"] as const) {
      await phone.locator(".practice-options summary").click();
      await phone.getByRole("button", { name: tasks[topic], exact: true }).click();
      check(p.id + " equipment scene " + topic, (await phone.locator(".lesson svg").count()) > 0);
    }
    await phone.getByRole("button", { name: /תרגול עצמאי/ }).click();
    check("compact clock without virtual inputs "+p.id,await phone.locator(".q-mini").isVisible() && !(await phone.locator(".virtual-patient").count()));
    await modes.last().click();
    check("freestyle stays paused across lessons " + p.id, await phone.getByRole("button", { name: "הפעלת השעון" }).isVisible());
    await phone.getByRole("button", { name: "הפעלת השעון" }).click();
    await phone.locator(".custom-trace summary").click();
    await phone.locator(".custom-trace input").fill("225");
    await phone.getByRole("button", { name: "התחלת המסלול" }).click();
    await phone.locator("[data-minutes='30']").click();
    check("custom trace reaches the selected value " + p.id, (await phone.locator(".meter-reading").innerText()).includes("225"));
    await phone.locator(".chart-period button").last().click();
    check("freestyle 24h monitor " + p.id, (await phone.locator(".monitor-scrub").getAttribute("max")) === "288");
    await phone.locator(".custom-trace summary").click();
    await phone.evaluate(() => window.scrollTo(0, 0));
    await phone.screenshot({ path: path.join(shots, p.id + "-free.png"), fullPage: true, scale: "css" });
    const guide = simulatorGuide[p.id];
    const tips = bench.locator(".control-guide select");
    check("official demo link " + p.id, (await phone.locator(".lab-tools a").last().getAttribute("href")) === guide.url);
    for (const [control, , explanation] of guide.tips) {
      await tips.selectOption(control);
      check(
        "preview without activating " + p.id + " " + control,
        (await bench.locator('[data-glow=true]').getAttribute("data-control")) === control &&
          (await bench.locator(".control-guide p").innerText()) === explanation,
      );
    }
    await noOverflow(phone, "control guide " + p.id);
    await bench.getByRole("button", { name: "סגירת ההסבר" }).click();
    check("preview clears " + p.id, !(await bench.locator("[data-glow=true]").count()));
    const picker = phone.locator(".case-picker select");
    if (p.needsPhone) {
      await picker.selectOption("meal");
      await hit("last");
      check("Mobi last meal opens the matching event log", (await bench.locator(".device-list").innerText()).includes("36"));
      await hit("home");
      await hit("bolus");
      check("Mobi Next waits for carbs", await bench.locator("[data-control=review]").isDisabled());
    }
    await picker.selectOption("signal");
    const review = phone.locator(".case-review");
    await review.locator("summary").click();
    check("scenario starts with missing sensor " + p.id, (await review.innerText()).includes("חסרים"));
    await phone.getByRole("button", { name: "נתונים חוזרים" }).click();
    check("feedback tracks recovery " + p.id, (await review.innerText()).includes("חזרו"));
    await picker.selectOption("");
    if (p.id === "tandem-tslim") {
      for (const key of ["lock", "lock", "1", "2", "3"]) await hit(key);
    }
    if (p.needsPhone) {
      await phone.getByLabel("הטלפון זמין").uncheck();
      check("no app controls when phone absent", !(await bench.locator('[data-control="bolus"]').count()));
      await phone.getByRole("button", { name: "בדיקת נוריות המשאבה" }).click();
      check("Mobi has two status lights", (await bench.locator("[data-lit=true] .light-a,[data-lit=true] .light-b").count()) === 2);
      await phone.getByLabel("הטלפון זמין").check();
    }
    await phone.getByRole("button", { name: "עצירת השעון" }).click();
    await phone.getByRole("button", { name: "שמירת נקודת חזרה" }).click();
    for (const key of meal.slice(0, -1)) await hit(key);
    await bench.locator('[data-meal-pulse="2"]').click();
    check("no virtual bolus before confirmation " + p.id, !(await phone.locator(".comparison-key").count()));
    await hit(meal.at(-1)!);
    await phone.getByText("התרגול הסתיים.", { exact: false }).waitFor();
    await phone.locator("[data-minutes='60']").click();
    await phone.locator("[data-minutes='60']").click();
    const [withPulse, withoutPulse] = (await phone.locator(".comparison-values bdi").allTextContents()).map(Number);
    check("paired physiological response " + p.id, withPulse! < withoutPulse! && withPulse! > 124);
    check("virtual bolus reaches history " + p.id, (await phone.locator(".event-log").innerText()).includes("בולוס מדומה"));
    await phone.locator(".chart-period button").nth(1).click();
    await phone.locator(".sim-jump button").first().click();
    await phone.locator(".telemetry").screenshot({ path: path.join(shots, p.id + "-response.png"), scale: "css" });
    await phone.locator(".sim-checkpoint button").last().click();
    check("restoring clears later boluses " + p.id, !(await phone.locator(".comparison-key").count()));
    if (p.tubeless) {
      const patient = phone.locator(".virtual-patient");
      await patient.locator("summary").click();
      await patient.locator("details select").nth(1).selectOption("high");
      await patient.locator("details button").click();
      await phone.locator('[data-scene="meal"]').click();
      await patient.locator(".patient-pulse select").selectOption("2");
      await patient.locator(".patient-pulse button").click();
      await phone.locator("[data-minutes='60']").click();
      await phone.locator("[data-minutes='60']").click();
      check("virtual patient has a stronger response after changing sensitivity", Number(await phone.locator(".comparison-values bdi").first().innerText()) < withPulse!);
      await noOverflow(phone, "virtual patient");
      await patient.screenshot({ path: path.join(shots, "virtual-patient.png"), scale: "css" });
      await phone.locator(".sim-checkpoint button").last().click();
    }
    for (const key of meal) await hit(key);
    check("food alone does not log a bolus " + p.id, !(await phone.locator(".comparison-key").count()));
    await phone.getByRole("button", { name: "הפעלת השעון" }).click();
    await phone.getByRole("button", { name: "אין נתונים", exact: true }).click();
    await phone.getByRole("button", { name: "נתונים חוזרים" }).click();
    await bench.screenshot({ path: path.join(shots, p.id + "-practice.png") });
    await phone.getByRole("button", { name: "עצירת השעון" }).click();
    const play = phone.locator(".telemetry");
    const t = await play.locator("time").innerText();
    await phone.locator('[data-scene="low"]').click();
    await play.locator('[data-minutes="30"]').click();
    check(
      "dynamic readings and alerts " + p.id,
      (await play.locator("time").innerText()) !== t && (await phone.locator(".event-log").innerText()).includes("ערך נמוך"),
    );
    await bench.locator(".bench-alert").click();
    await hit("graph");
    if (mini) {
      await hit("up");
      await hit("left");
      check("780G graph zooms with the rocker", (await bench.locator(".mini-graph").innerText()).includes("6 hr"));
      await bench.locator(".mini-glass").screenshot({ path: path.join(shots, "780g-graph.png") });
    } else {
      await hit("graph");
      const slider = bench.locator("input[type=range]");
      const bounds = await bench.locator(".graph-btn").boundingBox();
      if (!bounds) throw Error("Graph has no bounds");
      const y = bounds.y + bounds.height / 2;
      await phone.mouse.move(bounds.x + bounds.width * 0.9, y);
      await phone.mouse.down();
      await phone.mouse.move(bounds.x + bounds.width * 0.25, y, { steps: 5 });
      await phone.mouse.up();
      check(
        "scrub by dragging across graph " + p.id,
        Number(await slider.inputValue()) < Number(await slider.getAttribute("max")) / 2,
      );
      await slider.press("End");
      await slider.press("ArrowLeft");
      check(
        "touch graph lets you inspect old readings " + p.id,
        Number(await slider.inputValue()) === Number(await slider.getAttribute("max")) - 1,
      );
    }
    await hit("back");
    if (mini) {
      await hit("up");
      const status = bench.locator(".mini-list");
      check(
        "780G status shortcut",
        (await status.innerText()).includes("Suspend All Delivery") && (await status.locator(".battery-icon").isVisible()),
      );
      await bench.locator(".mini-glass").screenshot({ path: path.join(shots, "780g-status.png") });
      await hit("down");
      await hit("select");
      const pumpInfo = await status.innerText();
      check("780G pump details show battery and reservoir", pumpInfo.includes("Battery") && pumpInfo.includes("Reservoir"));
      await hit("back");
      await hit("back");
    } else {
      await hit(p.needsPhone ? "activity" : "menu");
      if (p.id === "tandem-tslim") {
        await hit("page");
        await hit("history");
        await hit("log");
        await hit("page");
        check(
          "t:slim paged menu has the meal history",
          (await bench.locator(".device-list").innerText()).includes("ארוחה לדוגמה · 36"),
        );
        await hit("back");
        await hit("back");
        await hit("page");
      }
      await hit("load");
      await hit("replace");
      await hit("new");
      check(
        "replacement updates supply " + p.id,
        (await phone.locator(".event-supplies meter").last().getAttribute("value")) === "100",
      );
    }
    if (p.id.startsWith("tandem")) {
      if (p.needsPhone) await hit("status");
      else {
        await hit("menu");
        await hit("pump");
        await hit("profiles");
        await hit("pumpSettings");
      }
      if (p.needsPhone) {
        await hit("pump");
        await hit("quickSettings");
      }
      await hit("quick");
      const hardware = p.needsPhone ? "lamp" : "lock";
      await bench.locator('[data-control="' + hardware + '"]').click({ delay: 800 });
      await hit(hardware);
      check(
        "Tandem long press starts a click-only rehearsal " + p.id,
        (await bench.locator(".quick-rehearsal strong").innerText()).includes("1"),
      );
      await bench.getByRole("button", { name: "סיום תרגול", exact: true }).click();
    }
    await modes.first().click();
    const power = practice(p).scenarios.power.steps;
    await phone.getByRole("button", { name: power[0]!.action, exact: true }).click();
    await modes.last().click();
    await phone.getByRole("button", { name: "איפוס ההדגמה" }).click();
    check("reset clears " + p.id, (await phone.locator(".event-log li").count()) === 1);
    await modes.first().click();
    check("freestyle reset preserves training " + p.id, await phone.getByText(power[1]!.cue, { exact: true }).first().isVisible());
    await modes.last().click();

    await phone.getByRole("button", { name: "עצירת השעון" }).click();
    const sequence = async (...keys: string[]) => {
      for (const key of keys) await hit(key);
    };
    const state = () => bench.locator(".bench-state").innerText();
    async function swipe(selector: string, dir: number) {
      const el = bench.locator(selector).first();
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      if (!box) throw Error("Missing swipe target " + selector);
      const y = box.y + box.height / 2;
      await phone.mouse.move(box.x + box.width * 0.45 - dir * 28, y);
      await phone.mouse.down();
      await phone.mouse.move(box.x + box.width * 0.45 + dir * 28, y, { steps: 6 });
      await phone.mouse.up();
    }
    if (p.tubeless) {
      await swipe(".pod-box", 1);
      check(
        "Hebrew controller swipes from dashboard to insulin",
        (await bench.locator(".pod-box").getAttribute("data-tab")) === "basal",
      );
      await hit("pod");
      await bench.locator(".touch-glass").screenshot({ path: path.join(shots, "pod-info.png") });
      check("Omnipod counts down to expiry", (await bench.locator(".pod-expiry strong").innerText()) === "48:00");
      await hit("load");
      check("Pod details include the reminder", (await bench.locator(".pod-expiry").innerText()).includes("04:00"));
      await sequence("replace", "new", "pod");
      check("Changing the demo Pod restarts the countdown", (await bench.locator(".pod-expiry strong").innerText()) === "72:00");
      await hit("home");
    }
    if (p.id === "tandem-tslim") {
      await sequence("bolus", "calculation");
      check(
        "t:slim calculation view is explicitly simulated",
        (await bench.locator(".device-list").innerText()).includes("No dose calculated"),
      );
      await sequence("back", "back", "lock");
      check("t:slim top button blanks the screen", await bench.locator(".touch-glass[data-screen=asleep]").isVisible());
      await hit("lock");
      await bench.locator(".touch-glass").screenshot({ path: path.join(shots, "tslim-locked.png") });
      check(
        "t:slim lock retains the graph without an active menu",
        (await bench.locator(".dashboard-plot").isVisible()) && !(await bench.locator("[data-control=menu]").count()),
      );
      await bench.locator(".slim-info").click({ clickCount: 3 });
      check("three inactive taps turn the t:slim display off", await bench.locator(".touch-glass[data-screen=asleep]").isVisible());
      await sequence("lock", "1", "2", "3");
    }
    if (!mini) {
      await sequence("bolus", "glucose", "sample-118", "carbs", "3", "6", "accept", "carbs", "delete", "back", "review");
      const review = await bench.locator(".review-values").innerText();
      check("glucose samples and cancelled carb edits " + p.id, review.includes("118") && review.includes("36"));
      await sequence("back", "back");
      if (p.needsPhone) {
        await sequence("bolus", "glucose", "sample-164");
        await phone.getByLabel("הטלפון זמין").uncheck();
        await phone.getByLabel("הטלפון זמין").check();
        await hit("bolus");
        check("Mobi reconnect clears unfinished sample", !(await bench.locator("[data-control=glucose]").innerText()).includes("164"));
        await hit("back");
      }
    }
    if (mini) {
      const sleep = bench.getByRole("button",{name:"כיבוי מסך המשאבה",exact:true});
      await sleep.focus();
      await phone.keyboard.press("Enter");
      check("780G keyboard sleep without timed keypress", await bench.locator(".mini-glass[data-screen=asleep]").isVisible());
      check("780G wake action keeps focus", await bench.getByRole("button",{name:"הפעלת מסך המשאבה"}).evaluate(el=>el===document.activeElement));
      await hit("select");
      await sequence("select", "up", "select");
      await bench.locator(".key-back").click({ delay: 1000 });
      await bench.locator(".key-graph").click({ delay: 2150 });
      check("780G physical sleep shortcut", await bench.locator(".mini-glass[data-screen=asleep]").isVisible());
      await sequence("select", "graph", "graph");
      check("780G wake and graph exit", await bench.locator(".mini-home").isVisible());
      await hit("right");
      check("780G time in range opens on the 24 hour ring", await bench.locator(".range-ring").isVisible());
      await bench.locator(".mini-glass").screenshot({ path: path.join(shots, "780g-range.png") });
      await hit("down");
      check("780G range details match the recorded window", (await bench.locator(".range-details").innerText()).includes("70–180"));
      await hit("left");
      check("780G left returns from range details", await bench.locator(".mini-home").isVisible());
      await sequence("select", "up", "select", "select", "down", "select", "up", "select", "up", "select");
      check("780G sets a 90 minute target", (await state()).includes("01:30"));
      await sequence("select", "up", "select", "select", "select");
      check("780G cancels target", (await state()).includes("אוטומטי"));
    } else if (p.tubeless) {
      await sequence("menu", "exercise", "duration", "duration-1440", "start", "cancel", "start", "confirm");
      check("Omnipod shows 24:00 on the activity tab", (await bench.locator(".pod-box").innerText()).includes("24:00"));
      await sequence(
        "stop-activity",
        "back",
        "stop-activity",
        "start",
        "menu",
        "automation",
        "toggle",
        "menu",
        "suspend",
        "pauseDuration",
        "toggle",
      );
      await play.locator('[data-minutes="30"]').click();
      check("Omnipod pause has a countdown", (await state()).includes("00:30"));
      await play.locator('[data-minutes="30"]').click();
      check(
        "Omnipod requires explicit resume",
        (await state()).includes("מושהה") && (await bench.locator(".bench-alert").isVisible()),
      );
      await sequence("menu", "suspend", "toggle", "graph", "span-12");
      check("Omnipod graph uses a 12 hour window", (await bench.locator("input[type=range]").getAttribute("max")) === "144");
      await bench.locator(".touch-glass").screenshot({ path: path.join(shots, "pod-graph.png") });
      const legend = bench.locator(".pod-legend summary");
      await legend.click();
      check("Omnipod shows the chart key", await bench.locator(".pod-legend div").isVisible());
      await legend.click();
    } else {
      if (p.needsPhone) await hit("activity");
      else await sequence("menu", "activity");
      await sequence("schedule", "enabled", "save", "exercise");
      if (p.needsPhone) {
        check("Mobi exercise is a switch", (await bench.locator("[data-control=exercise]").getAttribute("aria-checked")) === "true");
        await hit("home");
        const band = await bench.locator(".activity-band").innerText();
        check("Mobi distinguishes automation and exercise", band.includes("Control-IQ+") && band.includes("Exercise"));
        await hit("activity");
        await sequence("sleep", "sleep", "home");
        await phone.locator("[data-signal=missing]").click();
        await play.locator('[data-minutes="30"]').click();
        await hit("notifications");
        await swipe(".mobi-notice", -1);
        check(
          "Mobi swipe reveals individual dismissal",
          (await bench.locator(".mobi-notice").first().getAttribute("data-reveal")) === "true",
        );
        await hit("item-0");
        check(
          "Mobi dismisses just one notification",
          (await bench.locator("[data-control=item-0]").isVisible()) && !(await bench.locator("[data-control=item-1]").count()),
        );
        await sequence("read", "pastAlerts", "home");
      } else {
        await sequence("timer", "duration", "2", "9");
        check("t:slim timer rejects 29 minutes", await bench.locator("[data-control=save]").isDisabled());
        await sequence("delete", "delete", "1", "3", "0", "save", "start");
        check("t:slim confirms timer", (await state()).includes("01:30"));
        await hit("span");
        check("t:slim advances to six hours", (await bench.locator("[data-control=span]").innerText()).startsWith("6"));
        await sequence("lock", "lock", "1");
        await phone.locator("[data-signal=missing]").click();
        await sequence("2", "3");
        check(
          "t:slim resets to three hours and preserves unlock progress across signal loss",
          (await bench.locator("[data-control=span]").innerText()).replace(/\s+/g, " ").toLowerCase() === "3 hrs",
        );
      }
      await phone.locator("[data-signal=recovered]").click();
      await phone.locator("[data-scene=night]").click();
      check("scheduled sleep starts on " + p.id, (await state()).includes("שינה"));
    }
    await noOverflow(phone, "free practice " + p.id);
    await phone.goto(BASE + "/pumps/" + p.id + "/practice#sleep");
    await phone.locator(".brief h2", { hasText: tasks.sleep }).waitFor();
    check("chapter link changes task in the same tab " + p.id, true);
    await phone.goto(BASE + "/pumps/" + p.id + "/practice#free");
    await phone.locator(".lab .signal").waitFor();
    if (mini) {
      await phone.setViewportSize({ width: 1280, height: 900 });
      await phone.locator(".day-toggle input").check();
      await phone.locator("[data-minutes='30']").click();
      await phone.evaluate(() => window.scrollTo(0, 0));
      await noOverflow(phone, "desktop simulator");
      await phone.screenshot({ path: path.join(shots, "day-desktop.png"), scale: "css" });
      await phone.setViewportSize({ width: 375, height: 760 });
    }
  }
  await phone.screenshot({ path: path.join(shots, "m-practice.png"), fullPage: true });
  // Staff login and limits
  await staff.goto(`${BASE}/staff`);
  check("staff area asks for a login", staff.url().endsWith("/staff/login"));
  await signIn(staff, "dana", "wrong-password");
  await staff.waitForSelector("text=שגויים");
  check("a wrong password is refused", staff.url().endsWith("/staff/login"));
  await signIn(staff, "dana");
  await staff.waitForURL(`${BASE}/staff`);
  check("a clinic sees only its own patients", (await staff.locator("main li a").count()) === 5);

  const region = await (await browser.newContext({ locale: "he-IL" })).newPage();
  await region.goto(BASE + "/pilot/staff/tandem-tslim");
  await region.getByRole("link", { name: "כניסה למרכז הידע" }).click();
  await region.fill("[name=username]", "region");
  await region.fill("[name=password]", password);
  await region.click("main form button");
  await region.waitForURL("**/staff/knowledge/tandem-tslim");
  check("staff login from the pilot returns to the selected model", true);
  await region.goto(BASE + "/staff");
  check("the region sees every clinic", (await region.locator("main li a").count()) === 8);
  const other = await region.locator("main li a", { hasText: "אסתר מבחן" }).getAttribute("href");
  await staff.goto(BASE + other);
  check("a clinic cannot open another clinic's patient", !(await staff.content()).includes("patient5@example.org"));

  await staff.goto(BASE + other!.replace("/staff/patients/", "/staff/preview/"));
  check("the preview respects clinic boundaries", !(await staff.locator("main .welcome, main .receipt").count()));
  await staff.goto(BASE + "/pumps/tandem-mobi/practice#sport");
  await swap(staff);
  await staff.waitForURL("**/staff/knowledge/tandem-mobi");
  await swap(staff);
  await staff.waitForURL("**/pumps/tandem-mobi/practice#sport");
  await staff.locator(".brief h2").filter({ hasText: tasks.sport }).waitFor();
  check("signed-in staff can switch to the full guide and back to the same practice topic", true);

  // Add a patient and make a QR link
  await staff.goto(`${BASE}/staff/patients/new`);
  await staff.fill("[name=firstName]", "תמר");
  await staff.fill("[name=lastName]", "בדיקה");
  await staff.fill("[name=phone]", "050-0000099");
  await staff.fill("[name=email]", "e2e@example.org");
  await birth(staff, "09", "05", "1990");
  await staff.fill("[name=dailyUnits]", "42");
  await staff.fill("[name=weightKg]", "66");
  await staff.check("[name=pregnancy][value=no]");
  await staff.check("[name=rapidInsulin6m]");
  await staff.check("[name=cgmEntitlement]");
  await staff.check("[name=diabetesRecommendation]");
  await staff.check("[name=criteria][value=hba1c]");
  await staff.check("[name=consent]");
  await staff.screenshot({ path: path.join(shots, "d-new.png"), fullPage: true });
  await staff.click("main form.grid button.btn-main");
  await staff.waitForSelector("h1:has-text('תמר בדיקה')");
  const file = staff.url();
  await swap(staff);
  const preview = file.replace("/staff/patients/", "/staff/preview/");
  await staff.waitForURL(preview);
  await staff.click("button:has-text('מתחילים')");
  await staff.locator('label.choice input[value="low"]').check();
  await staff.click("button:has-text('המשך')");
  await staff.waitForSelector("text=שאלה 2 מתוך");
  await staff.reload();
  check("trying a patient answer as staff does not save it", await staff.getByRole("button", { name: "מתחילים" }).isVisible());
  await swap(staff);
  await staff.waitForURL(file);
  await phone.goto(preview);
  await phone.waitForURL("**/staff/login");
  check("a record preview requires staff authorization", true);
  check("draft cannot advance to a pump order",await staff.locator("input[name=pump]").count()===0);
  await staff.click("text=הצגת קוד QR");
  const link = await staff.locator("a[href*='/p/']").getAttribute("href");
  check("a QR code appears", await staff.locator("img[alt*='QR']").isVisible());
  await staff.screenshot({ path: path.join(shots, "d-qr.png") });
  staff.once("dialog", (d) => d.accept());
  await staff.click("text=הדמיית SMS");
  const sms = await staff.locator("p:has-text('זה הקישור')").first().textContent();
  check("the SMS does not mention a medical condition", !!sms && !/סוכרת|אינסולין|משאב/.test(sms));

  const activation = await staff.locator("a[href*='/p/']").getAttribute("href");
  const username = await staff.locator("section[aria-labelledby=send] strong").innerText();
  const secret = crypto.randomUUID();
  await phone.goto(link!);
  check("old activation link is revoked", await phone.getByText("הקישור הזה כבר לא פעיל").isVisible());
  await phone.goto(activation!);
  await phone.fill("[name=username]", username);
  await phone.fill("[name=password]", secret);
  await phone.fill("[name=confirm]", secret);
  await phone.click("main form button");
  await phone.waitForURL("**/patient/login?activated=1");
  await phone.goto(activation!);
  check("one time activation", await phone.getByText("הקישור הזה כבר לא פעיל").isVisible());
  await phone.goto(BASE + "/patient/login");
  await phone.fill("[name=username]", username);
  await phone.fill("[name=password]", secret);
  await phone.click("main form button");
  await phone.waitForURL("**/questionnaire");
  await phone.click("button:has-text('מתחילים')");
  const second = await staff.context().newPage();
  await second.goto(file);
  await second.locator('button:has-text("עריכה")').click();
  await second.fill("[name=weightKg]", "89");
  const picks = ["low", "flexible", "flexible", "any", "android", "tubeless", "very", "skip", "skip", "any", "often", "g7", "open"];
  for (const [i, value] of picks.entries()) {
    await phone.waitForSelector(`text=שאלה ${i + 1} מתוך`);
    if (value === "skip") {
      await phone.getByRole("button", { name: "דילוג על השאלה" }).click();
      continue;
    }
    const input = phone.locator("label.choice input");
    await phone.locator('label.choice input[value="' + value + '"]').check();
    check(
      `question ${i + 1} accepts an answer`,
      (await input.evaluateAll((els) => els.filter((e) => (e as HTMLInputElement).checked).length)) === 1,
    );
    if (i === 1) {
      await second.locator("form:has(input[name=dailyUnits]) button").click();
      await second.locator('dialog [role=alert]').filter({hasText:"התיק השתנה"}).waitFor();
      check("intervening questionnaire preserves staff draft",await second.inputValue("[name=weightKg]")==="89");
      await second.close();
      await noOverflow(phone, "question");
      await phone.screenshot({ path: path.join(shots, "m-question.png") });
    }
    if (i === 5) {
      // Leaving halfway must not lose anything.
      await phone.click("button:has-text('המשך')");
      await phone.waitForSelector("text=שאלה 7 מתוך");
      await phone.reload();
      await phone.click("text=המשך מהמקום שבו עצרתי");
      check("continues where the patient stopped", await phone.getByText("שאלה 7 מתוך").isVisible());
      continue;
    }
    await phone.click("button:has-text('המשך')");
  }
  await phone.locator("main details summary").click();
  await phone.fill("main textarea", "אפשר לשחות עם זה?");
  await phone.waitForSelector("text=רגע לפני ששולחים");
  await phone.screenshot({ path: path.join(shots, "m-review.png"), fullPage: true });
  await phone.click("text=שליחה לצוות המרפאה");
  await phone.waitForURL("**/questionnaire/done");
  await noOverflow(phone, "done");
  await phone.screenshot({ path: path.join(shots, "m-done.png"), fullPage: true });
  const seen = (await phone.textContent("main")) ?? "";
  check("patient sees all four options without draft ranks", PUMPS.every((p) => seen.includes(p.short)) && !seen.includes("מקום 1"));
  check("patient does not see clinical traces", !(await phone.locator('a[href*="/staff/rules"]').count()));
  await phone.goto(`${BASE}/questionnaire`);
  check("a sent questionnaire cannot be reopened", phone.url().endsWith("/done"));

  // Staff see the result
  await staff.goto(file);
  await swap(staff);
  await staff.waitForURL(preview);
  check(
    "staff preview shows the patient receipt without rule links",
    (await staff.locator("main .result-list").innerText()) === (await phone.locator("main .result-list").innerText()) &&
      !(await staff.locator('main a[href*="/staff/rules"]').count()),
  );
  await swap(staff);
  await staff.waitForURL(file);
  const staffModels = await staff.locator("section[aria-labelledby=matches] li h3").allTextContents();
  check("staff see every model in catalogue order", staffModels.join(",")===PUMPS.map(p=>p.short).join(","));
  check("the patient's question reached the staff", await staff.getByText("אפשר לשחות עם זה?").isVisible());
  await staff.click("button:has-text('הודעות ויומן גישה')");
  const messages = (await staff.locator("dialog:has-text('הודעות ויומן גישה')").textContent()) ?? "";
  await staff.keyboard.press("Escape");
  check("the staff email has no patient name", messages.includes("שאלון חדש ממתין לך") && !messages.includes("תמר"));
  check("the stored message hides the personal link", !messages.includes("/p/"));
  await staff.click("text=סימון כבוצע: התקיימה שיחה");
  await staff.waitForSelector("text=סימון כבוצע: התקיימה שיחה", { state: "detached" });
  await staff.selectOption('[name=care]',"later");
  await staff.getByRole("button",{name:"שמירת תוכנית"}).click();
  await staff.locator('section[aria-label="תוכנית ומעקב"] [role=status]').getByText(/להחליט בהמשך/).waitFor();
  await staff.check('[name=pump][value="omnipod-5"]');
  await staff.fill("[name=reason]", "שוחה הרבה");
  await staff.click("text=שמירת הבחירה");
  await staff.waitForSelector("text=סימון כבוצע: המשאבה הוזמנה");
  await staff.reload();
  await staff.getByRole("button", { name: "עדכון הבחירה" }).click();
  await staff.locator("section[aria-labelledby=choice] [role=status]").waitFor();
  check("saving an unchanged choice creates no duplicate", !(await staff.getByText("בחירות קודמות").count()));
  check("choosing a pump moves the patient forward", true);
  await staff.screenshot({ path: path.join(shots, "d-patient.png"), fullPage: true });

  await staff.getByRole("button",{name:/המשאבה הוזמנה/}).click();
  await staff.getByRole("button",{name:/המשאבה חוברה/}).click();
  const contact=staff.locator('section[aria-label="תוכנית ומעקב"] details').first();
  await contact.locator("summary").click();
  for(const select of await contact.locator("select").all())await select.selectOption("fine");
  await contact.locator('[name=skin]').selectOption("support");
  await contact.getByRole("button",{name:"תיעוד שיחה"}).click();
  await contact.locator("summary").filter({hasText:"תועד"}).waitFor();
  await staff.reload();
  await staff.locator('section[aria-label="תוכנית ומעקב"] [role=status]').getByText(/קושי שדורש טיפול/).waitFor();
  console.log("ok   deferred decision, structured follow-up and unresolved help persisted");
  // The same staff pages on a phone
  await staff.setViewportSize({ width: 375, height: 760 });
  for (const [url, name] of [
    [file, "patient"],
    [`${BASE}/staff`, "staff"],
    [`${BASE}/staff/rules`, "rules"],
    [`${BASE}/staff/patients/new`, "new"],
  ] as const) {
    await staff.goto(url);
    await noOverflow(staff, `staff ${name}`);
    await staff.screenshot({ path: path.join(shots, `m-staff-${name}.png`), fullPage: true });
  }

  await staff.evaluate(() => window.scrollTo({ top: 450, behavior: "instant" }));
  check(
    "staff links stay below the main navigation",
    await staff.locator(".staff-nav").evaluate((nav) => {
      const header = document.querySelector(".site-header")!.getBoundingClientRect();
      return Math.abs(header.top) <= 1 && Math.abs(nav.getBoundingClientRect().top - header.bottom) <= 1;
    }),
  );

  for (const section of ["", "/cases", "/compare", "/timeline", "/omnipod-5", "/minimed-780g", "/tandem-tslim", "/tandem-mobi"]) {
    await staff.goto(BASE + "/staff/knowledge" + section);
    await noOverflow(staff, "staff knowledge " + section);
    check("knowledge available " + section, (await staff.locator("main article").count()) === 1);
  }
  await staff.goto(file);
  await staff.locator("button:has-text('עריכה')").click();
  await staff.locator("form:has(input[name=dailyUnits]) button").click();
  await staff.locator("dialog form:has(input[name=dailyUnits]) [role=status]").waitFor();
  await staff.keyboard.press("Escape");
  check("saving unchanged data keeps the report current", await staff.locator("section.result-list").isVisible());
  await staff.locator("button:has-text('עריכה')").click();
  const stale = await staff.context().newPage();
  await stale.goto(file);
  await stale.locator('button:has-text("עריכה")').click();
  await stale.fill("[name=weightKg]", "89");
  await staff.fill("[name=dailyUnits]", "43");
  await staff.locator("form:has(input[name=dailyUnits]) button").click();
  await staff.waitForSelector("text=חישוב מחדש לפי הנתונים המעודכנים");
  await stale.locator("form:has(input[name=dailyUnits]) button").click();
  await stale.locator('dialog [role=alert]').filter({hasText:"43"}).waitFor();
  check("stale clinical overwrite rejected with entered value preserved",await stale.inputValue("[name=weightKg]")==="89");
  await stale.close();
  await phone.reload();
  check("outdated result held", !(await phone.locator("section.result-list").count()));
  await staff.goto(BASE + "/staff");
  const registryRow = staff.locator('main a[href="' + new URL(file).pathname + '"]');
  check("registry flags a stale result", (await registryRow.innerText()).includes("בדיקה חוזרת"));
  await registryRow.click();
  await staff.click("text=חישוב מחדש לפי הנתונים המעודכנים");
  await staff.waitForSelector("text=תוצאה קודמת");
  await staff.goto(BASE + "/staff");
  check("registry uses only the newest report", !(await registryRow.innerText()).includes("בדיקה חוזרת"));
  await registryRow.click();
  await phone.reload();
  await phone.locator("section.result-list").waitFor();
  staff.once("dialog", (d) => d.accept());
  await staff.check('[name=pump][value="tandem-tslim"]');
  await staff.check('[name=switch]');
  await staff.getByRole("button", { name: "עדכון הבחירה" }).click();
  await staff.getByRole("button",{name:/סימון כבוצע: המשאבה הוזמנה/}).waitFor();
  await staff.reload();
  check("switch archives prior trial, visits and timestamps",
    await staff.getByText("תקופות מעקב קודמות",{exact:true}).first().isVisible() &&
    !(await staff.locator('[aria-labelledby=progress]').innerText()).includes("ימים שנשארו") &&
    !(await staff.locator('section[aria-label="תוכנית ומעקב"] details').count()));
  await staff.click("text=ביטול גישה");
  await staff.waitForSelector("text=ביטול גישה לחשבון", { state: "attached" });
  await phone.goto(BASE + "/questionnaire");
  await phone.waitForURL("**/patient/login");
  check("revoked patient can't reopen results", true);
  check("no errors in the browser", errors.length === 0);
  if (errors.length) console.log(errors);
} catch (error) {
  failures.push("walk-through stopped");
  console.error(error);
} finally {
  await browser.close();
  server.kill();
  await new Promise((r) => (server.exitCode != null ? r(null) : server.once("exit", r)));
  rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(failures.length ? `\n${failures.length} failed: ${failures.join("; ")}` : "\nAll passed");
process.exit(failures.length ? 1 : 0);
