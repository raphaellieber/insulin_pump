// Run the public pilot separately from the account-protected regression suite.
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { checkPatientPhones } from "./patient-phones";
import { checkCarbs } from "./carbs-browser";

const port = process.env.E2E_PILOT_PORT || "3188";
const base = "http://localhost:" + port;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
  // No usable DB. Patient and staff demos must work independently of clinic data.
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
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge", ignoreDefaultArgs: ["--hide-scrollbars"] });
try {
  for (
    let i = 0;
    i < 60 &&
    !(await fetch(base).then(
      (r) => r.ok,
      () => false,
    ));
    i++
  )
    await new Promise((r) => setTimeout(r, 250));
  await checkCarbs(browser, base);
  await checkPatientPhones(browser, base);
  const context = await browser.newContext({ viewport: { width: 375, height: 820 }, locale: "he-IL" });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (req) => {
    if (req.method() === "POST") errors.push("Unexpected POST " + req.url());
  });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(base + "/questionnaire");
  await page.getByRole("button", { name: "מתחילים" }).waitFor();
  async function headerPositions() {
    await page.evaluate(() => document.fonts.ready);
    return page.locator(".navigation .wordmark, #pages a, .view-switch > *").evaluateAll((els) =>
      els.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, width, height];
      }),
    );
  }
  const initialHeader = await headerPositions();
  assert.equal(initialHeader.length, 9);
  // A redirect can swap the menu for one render and restore it before waitForURL.
  const watchTabs = await page.evaluateHandle(() => {
    const original = Array.from(document.querySelectorAll("#pages a"), (a) => a.textContent).join(" | ");
    const changes = new Set<string>();
    const observer = new MutationObserver(() => {
      const current = Array.from(document.querySelectorAll("#pages a"), (a) => a.textContent).join(" | ");
      if (current !== original) changes.add(current);
    });
    observer.observe(document.querySelector(".site-header")!, { childList: true, subtree: true, characterData: true });
    return { observer, changes };
  });
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/staff");
  await page.locator(".staff-desk").waitFor();
  assert.deepEqual(await headerPositions(), initialHeader);
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/questionnaire");
  assert.deepEqual(await headerPositions(), initialHeader);
  const transientMenus = await watchTabs.evaluate(({ observer, changes }) => {
    observer.disconnect();
    return [...changes];
  });
  await watchTabs.dispose();
  assert.deepEqual(transientMenus, [], "the shared tabs must stay visible throughout the view switch");
  console.log("ok   logo, tabs and switch stay in place throughout staff and patient navigation");
  await page.locator('#pages a[href="/sensors"]').click();
  await page.waitForURL(base + "/sensors");
  assert.equal(await page.locator("main article").count(), 3);
  await page.setViewportSize({ width: 375, height: 820 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator('main a[href="#libre-2-plus"]').click();
  await page.locator("#libre-2-plus:target").waitFor();
  await page.locator('#libre-2-plus a[href="/pumps/omnipod-5"]').click();
  await page.locator('main a[href="/sensors#dexcom-g7"]').click();
  await page.locator("#dexcom-g7:target").waitFor();
  await page.locator('main a[href="/compare?topic=sensor"]').click();
  await page.locator('main a[href="/sensors"]').click();
  await page.waitForURL(base + "/sensors");
  console.log("ok   sensor guide links to compatible pumps and back from comparison");
  for (const [path, expected] of [
    ["/staff/login", "/staff"],
    ["/staff/patients/not-a-record", "/staff"],
    ["/staff/patients/new", "/staff"],
    ["/staff/rules", "/staff/rules"],
    ["/pilot/staff/omnipod-5", "/staff/knowledge/omnipod-5"],
    ["/staff/knowledge/compare", "/staff/knowledge/compare"],
    ["/p/fake", "/questionnaire"],
    ["/questionnaire/open", "/questionnaire"],
    ["/patient/login", "/questionnaire"],
  ] as const) {
    await page.goto(base + path);
    await page.waitForURL(base + expected);
    await page.locator("main h1").first().waitFor();
    assert.equal(await page.locator("input[type=password],input[name=username]").count(), 0, path);
    assert.ok(!(await page.locator("main").innerText()).includes("סיסמה"), path);
  }
  console.log("ok   pilot links and staff library open without credentials");
  const button = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await page.locator(".welcome details summary").click();
  await page.locator('.welcome a[href="/pumps/omnipod-5#kids"]').click();
  await page.locator("#kids[open]").waitFor();
  await page.locator('a[href="#backup"]').click();
  await page.locator("#backup[open]").waitFor();
  await page.goto(base + "/questionnaire");
  await button("הצגת סיכום לדוגמה בלי למלא שאלון");
  await page.locator(".receipt .result-list > ol > li").nth(3).waitFor();
  await page.getByRole("button", { name: "חזרה לשאלון" }).first().click();
  await button("מתחילים");
  const picks = ["low", "flexible", "flexible", "any", "android", "tubeless", "very", "skip", "skip", "any", "often", "g7", "open"];
  for (const [i, answer] of picks.entries()) {
    if (answer === "skip") {
      await button("דילוג על השאלה");
      continue;
    }
    await page.locator('label.choice input[value="' + answer + '"]').check();
    await button("המשך");
    if (i === 3) {
      await page.getByText("שאלה 5 מתוך", { exact: false }).waitFor();
      await page.reload();
      await page.locator('.welcome a[href*="/learn"]').click();
      await page.getByRole("link", { name: "חזרה לשאלון" }).first().click();
      await button("המשך מהמקום שבו עצרתי");
      await page.getByText("שאלה 5 מתוך", { exact: false }).waitFor();
    }
  }
  await page.locator(".review details summary").click();
  assert.equal(await page.locator('main textarea, main [value="parent"]').count(), 0);
  await page.locator('main input[value="alarms"]').check();
  await button("הצגת התוצאות");
  await page.locator(".receipt .result-list > ol > li").first().waitFor();
  assert.equal(await page.locator(".receipt [data-rank]").count(), 0);
  await page.emulateMedia({ media: "print" });
  assert.ok(await page.getByRole("listitem").filter({hasText:"אילו התראות אשמע בלילה?"}).isVisible());
  assert.ok(!(await page.locator(".answer-list").isVisible()));
  assert.ok(!(await page.locator(".result-list").isVisible()));
  await page.emulateMedia({ media: "screen" });
  await page.locator(".print-details").check();
  await page.emulateMedia({ media: "print" });
  assert.ok(await page.locator(".answer-list").isVisible());
  await page.emulateMedia({ media: "screen" });
  await button("עריכת התשובות");
  await page.locator("#edit-answer-10").click();
  await button("ביטול וחזרה לסיכום");
  await page.locator("#edit-answer-10:focus").waitFor();
  await page.locator("#edit-answer-11").click();
  await page.locator('main input[value="none"]').check();
  await button("שמירת השינוי");
  await page.locator("#edit-answer-11:focus").waitFor();
  assert.equal(await page.locator(".review > ul > li").count(), 12);
  await page.locator("#edit-answer-11").click();
  await page.locator('main input[value="g7"]').check();
  await button("שמירת השינוי");
  await page.locator('main input[value="open"]').check();
  await button("המשך");
  await button("הצגת התוצאות");
  await page.locator(".receipt").waitFor();
  assert.equal(await page.locator(".receipt .result-list > ol > li").count(), 4);
  assert.equal(await page.locator('main a[href*="/staff/rules"]').count(), 0);
  const models = await page.locator(".result-list h3").allInnerTexts();
  console.log("ok   tab-local draft resumes and produces four options");
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/staff");

  await page.locator('main a[href*="/staff/rules#"]').first().waitFor();
  assert.deepEqual((await page.locator(".result-list h3").allInnerTexts()).sort(), models.sort());
  assert.equal(await page.locator(".result-list [data-rank]").count(), 0);
  await page.locator(".result-list h4").filter({ hasText: "מנגנון והגדרות" }).first().waitFor();
  assert.equal(await page.locator(".result-list > ol > li").count(), 4);
  console.log("ok   public staff view keeps preferences unranked");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/questionnaire");
  await page.locator(".receipt").waitFor();
  const separate = await page.context().newPage();
  await separate.goto(base + "/questionnaire");
  await separate.getByRole("button", { name: "מתחילים" }).waitFor();
  // A legacy draft must not expose old notes or caregiver fields in either view.
  await separate.evaluate(() =>
    sessionStorage.setItem(
      "pump-pilot-draft-v1",
      JSON.stringify({ answers: { questions: "fictional note", filledBy: "parent", dailyBand: "unknown" } }),
    ),
  );
  await separate.reload();
  await separate.locator(".welcome").waitFor();
  assert.deepEqual(await separate.evaluate(() => JSON.parse(sessionStorage.getItem("pump-pilot-draft-v1")!).answers), {
    dailyBand: "unknown",
  });
  // Reproduce a four unranked models. A previous filter on the directory must not select a winner.
  await separate.evaluate(() => {
    sessionStorage.setItem("compare-hidden", JSON.stringify(["omnipod-5", "minimed-780g"]));
    sessionStorage.setItem("pump-pilot-draft-v1", JSON.stringify({
      answers: {
        dailyBand: "unknown", language: "flexible", extended: "unknown", control: ["any"],
        phone: "iphone", tubing: "unsure", size: "not", planning: "skip", cycle: "skip",
        intervention: "any", water: "rarely", sensor: "none", keepSensor: "important",
      },
      finished: new Date().toISOString(),
    }));
  });
  await separate.reload();
  await separate.locator(".result-list summary").click();
  assert.equal(await separate.evaluate(() => JSON.parse(sessionStorage.getItem("pump-pilot-draft-v1")!).answers.keepSensor), undefined);
  assert.equal(await separate.locator(".result-list input:visible:checked").count(), 4);
  assert.equal(await separate.locator(".result-list [data-rank]").count(), 0);
  await separate.locator(".view-switch a").click();
  await separate.locator(".result-list h4").first().waitFor();
  assert.equal(await separate.locator(".result-list [data-rank]").count(), 0);
  await separate.locator(".result-list summary").first().click();
  assert.equal(await separate.locator(".result-list input:visible:checked").count(), 4);
  await separate.close();
  console.log("ok   demo privacy, print, editing, legacy draft cleanup and unranked catalogue");
  await page.bringToFront();
  page.once("dialog", (dialog) => dialog.dismiss());
  await button("התחלה מחדש");
  await page.locator(".receipt").waitFor();
  page.once("dialog", (dialog) => dialog.accept());
  await button("התחלה מחדש");
  await page.reload();
  await page.getByRole("button", { name: "מתחילים" }).waitFor();
  await page.goto(base + "/staff/knowledge");
  const desk = page.locator(".staff-desk");
  await desk.locator(".chapter-lead").waitFor();
  assert.equal(await desk.locator("select,details").count(), 0);
  assert.equal(await desk.locator(".desk-model").count(), 4);
  await desk.locator(".model-bar [data-device=omnipod-5]").click();
  await desk.locator(".desk-rail nav button").filter({ hasText: "אלגוריתם" }).click();
  await desk.locator(".unit-index button").filter({ hasText: "AIT" }).click();
  await desk.locator(".chapter-lead h2").filter({ hasText: "AIT" }).waitFor();
  assert.equal(await desk.locator(".desk-model").count(), 1);
  assert.ok((await desk.innerText()).includes("חצי שעה"));
  await desk.locator(".session-steps input").first().check();
  await desk.locator(".chapter-actions button[aria-pressed]").click();
  await page.reload();
  await desk.locator(".chapter-actions button[aria-pressed=true]").waitFor();
  await desk.locator(".model-bar [data-device=tandem-mobi]").click();
  await desk.locator(".desk-model[data-model=tandem-mobi]").waitFor();
  assert.ok((await desk.locator(".chapter-lead h2").innerText()).includes("AIT"));
  assert.equal(await desk.locator(".chapter-actions button[aria-pressed=true]").count(), 0);
  await page.goBack();
  await desk.locator(".desk-model[data-model=omnipod-5]").waitFor();
  await desk.locator(".desk-search input").fill("חסימה");
  await desk.locator(".desk-results button").filter({ hasText: "אתר בעייתי" }).first().click();
  await desk.locator(".chapter-lead h2").filter({ hasText: "חסימה" }).waitFor();
  await desk.locator(".desk-rail nav button").filter({ hasText: "מקרים" }).click();
  await desk.locator(".case-answers").waitFor();
  assert.equal(await desk.locator(".unit-index button").count(), 12);
  const caseRow = desk.locator(".unit-index");
  await caseRow.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await caseRow.locator("button").first().click();
  await caseRow.locator("button").nth(1).click();
  await desk.locator(".chapter-lead h2").filter({ hasText: "אימון" }).waitFor();
  assert.equal(await page.evaluate(() => window.scrollY), before);
  await desk.locator(".case-answers button").last().click();
  assert.ok((await desk.locator(".case-reason").innerText()).includes("סנכרון"));
  await desk.locator(".case-answers button").first().click();
  assert.ok((await desk.locator(".case-reason").innerText()).includes("נכון"));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await desk.locator(".safety-jumps button").first().click();
  await desk.locator(".clinical-warning").filter({ hasText: "גלוקגון" }).waitFor();
  assert.ok((await desk.locator(".clinical-warning").innerText()).includes("101"));
  await desk.locator(".chapter-picker").click();
  await desk.locator(".desk-search input").fill("הקאות");
  await desk.locator(".desk-search input").press("Enter");
  await desk.locator(".chapter-lead h2").filter({ hasText: "מחלה" }).waitFor();
  await desk.locator(".desk-rail nav button").filter({ hasText: "תרגול בטיחות" }).click();
  await desk.locator(".case-answers button").nth(2).waitFor();
  assert.equal(await desk.locator(".chapter-actions [aria-pressed]").count(), 0);
  assert.equal(await desk.locator(".case-reason:visible, .print-answer:visible").count(), 0);
  await desk.locator(".case-answers button").first().click();
  await desk.locator(".case-reason[data-correct=false]").waitFor();
  await desk.locator(".case-answers button").nth(1).click();
  await desk.locator(".case-reason[data-correct=true]").waitFor();
  await page.reload();
  await desk.locator(".case-reason[data-correct=true]").waitFor();
  assert.match(await desk.locator(".assessment-summary").innerText(), /נענו 1 מתוך 8 .*נכון בניסיון ראשון 0/);
  await page.emulateMedia({ media: "print" });
  await desk.locator(".print-answer").first().waitFor();
  await desk.locator(".observer-sheet").waitFor();
  assert.equal(await desk.locator(".case-answers:visible, .assessment-summary:visible").count(), 0);
  await page.emulateMedia({ media: "screen" });
  await desk.locator(".model-bar [data-device=tandem-mobi]").click();
  await desk.locator(".assessment-summary").filter({ hasText: "נענו 0 מתוך" }).waitFor();
  await desk.locator(".case-answers button").first().click();
  await desk.locator(".assessment-actions button").first().click();
  await desk.locator(".clinical-warning").filter({ hasText: "גלוקגון" }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await desk.locator(".related-topics .test-yourself").click();
  await desk.locator(".case-reason[data-correct=false]").waitFor();
  assert.equal(await desk.locator(".observer-sheet:visible").count(), 0);
  console.log("ok   mobile safety navigation, search, feedback, first attempt, print and remediation");
  await page.getByRole("link", { name: "תיקי הדגמה" }).click();
  await page.getByRole("button", { name: /דוגמה מוכנה/ }).click();
  await page.locator(".result-list").waitFor();
  console.log("ok   staff topic search, comparison, progress, case practice and demo records");
  // Follow the illuminated control, then repeat the same exercise with hints off.
  for (const [model, topic] of [
    ["omnipod-5", "ratio"],
    ["minimed-780g", "meal"],
    ["tandem-mobi", "platform"],
    ["tandem-tslim", "recovery"],
  ]) {
    await page.goto(base + "/staff/knowledge/" + model + "?topic=" + topic);
    const lab = page.locator(".staff-lab");
    const device = lab.locator(".instrument");
    await device.waitFor();
    assert.equal(await device.getAttribute("data-pump"), model);
    const path: string[] = [];
    if (model === "omnipod-5") {
      await device.locator('[data-control="pod"]').click();
      await lab.getByText(/נסו שוב/).waitFor();
    }
    while ((await lab.getAttribute("data-complete")) !== "true") {
      const next = device.locator("[data-glow=true]");
      assert.equal(await next.count(), 1, model + " " + topic);
      const control = await next.getAttribute("data-control");
      assert.ok(control && path.length < 24);
      path.push(control);
      await next.click();
    }
    await lab.locator(".lab-switch button").last().click();
    await lab.locator(".telemetry").waitFor();
    assert.equal(await lab.locator(".clock-row select").inputValue(), "1");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "staff freestyle fits " + model);
    for (const selector of [".telemetry", ".bench"]) {
      const area = await lab.locator(selector).boundingBox();
      assert.ok(area && area.width >= 250, "usable staff freestyle " + selector + " " + model);
    }
    if (model === "omnipod-5") await lab.screenshot({ path: "test-results/shots/staff-freestyle.png", scale: "css" });
    assert.equal(await device.locator("[data-glow=true]").count(), 0);
    assert.equal(await lab.getAttribute("data-complete"), "false");
    for (const id of path) await device.locator('[data-control="' + id + '"]').click();
    await lab.locator(".lab-cue").getByText("המשימה הושלמה").waitFor();
    await lab.locator(".lab-actions button").first().click();
    assert.equal(await lab.getAttribute("data-complete"), "false");
    await lab.locator(".lab-switch button").first().click();
    assert.equal(await lab.getAttribute("data-complete"), "true");
    assert.ok(page.url().includes("/staff/knowledge/"));
  }
  console.log("ok   four inline instruments, guided and independent paths, mistakes, reset and progress");
  assert.deepEqual(errors, []);
  console.log("ok   role switch, per-tab isolation, reset and no submissions to the clinic");
} finally {
  await browser.close();
  server.kill();
}
