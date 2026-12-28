// Run the public pilot separately from the account-protected regression suite.
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const port = "3188";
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
  assert.equal(initialHeader.length, 8);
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
  await page.setViewportSize({ width: 375, height: 820 });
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
  await button("מתחילים");
  const picks = [
    "low",
    "flexible",
    "flexible",
    "any",
    "android",
    "tubeless",
    "very",
    "skip",
    "skip",
    "any",
    "often",
    "g7",
    "open",
  ];
  for (const [i, answer] of picks.entries()) {
    await page.locator('label.choice input[value="' + answer + '"]').check();
    await button("המשך");
    if (i === 3) {
      await page.getByText("שאלה 5 מתוך", { exact: false }).waitFor();
      await page.reload();
      await button("המשך מהמקום שבו עצרתי");
    }
  }
  await button("הצגת התוצאות");
  await page.locator(".receipt .result-list > ol > li").first().waitFor();
  assert.equal(await page.locator(".receipt .result-list > ol > li").count(), 4);
  assert.equal(await page.locator('main a[href*="/staff/rules"]').count(), 0);
  const first = await page.locator(".result-list h3").first().innerText();
  console.log("ok   tab-local draft resumes and produces four options");
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/staff");
  await page.locator(".result-list summary").filter({ hasText: "איך זה משפיע" }).first().click();
  await page.locator('main a[href*="/staff/rules#"]').first().waitFor();
  assert.equal(await page.locator(".result-list h3").first().innerText(), first);
  await page.locator(".result-list summary").filter({ hasText: "מנגנון והגדרות" }).first().click();
  await page.getByText("השוואה טכנית ומקרים מהמרפאה", { exact: true }).click();
  const desk = page.locator(".staff-desk");
  assert.equal(await desk.locator(".desk-model").count(), 4);
  await desk.locator("select").first().selectOption("omnipod-5");
  await desk.locator("select").nth(1).selectOption("duration");
  assert.equal(await desk.locator(".desk-model").count(), 1);
  assert.ok((await desk.innerText()).includes("חצי שעה"));
  await desk.locator("select").last().selectOption({ index: 2 });
  await desk.getByText("איך מפרשים את הממצאים?").click();
  assert.ok((await desk.innerText()).includes("סנכרון"));
  assert.equal(page.url(), base + "/staff");
  console.log("ok   scoring rationale, pump chapters and clinic cases open in place");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator(".view-switch a").click();
  await page.waitForURL(base + "/questionnaire");
  await page.locator(".receipt").waitFor();
  const separate = await page.context().newPage();
  await separate.goto(base + "/questionnaire");
  await separate.getByRole("button", { name: "מתחילים" }).waitFor();
  await button("התחלה מחדש");
  await page.reload();
  await page.getByRole("button", { name: "מתחילים" }).waitFor();
  assert.deepEqual(errors, []);
  console.log("ok   role switch, per-tab isolation, reset and no submissions to the clinic");
} finally {
  await browser.close();
  server.kill();
}
