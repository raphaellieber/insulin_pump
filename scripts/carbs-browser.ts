import assert from "node:assert/strict";
import type { Browser } from "playwright-core";

export async function checkCarbs(browser: Browser, base: string) {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, locale: "he-IL" });
  page.setDefaultTimeout(7500);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (r.method() === "POST") errors.push(r.url()); });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const summary = page.locator("#meal [role=status]").first();
  try {
    await page.goto(base);
    await page.locator('main a[href="/carbs"]').tap();
    await page.waitForURL(base + "/carbs");
    const opener = button("כתיבה או הכתבה");
    await opener.focus();
    await page.keyboard.press("Enter");
    await page.locator("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({state:"detached"});
    assert.ok(await opener.evaluate(el=>el===document.activeElement));
    await page.locator("#foods li button").first().tap();
    await button("½").tap();
    await button("הוספה לארוחה").tap();
    assert.match(await summary.innerText(), /25\.1/);
    await button("הוספה לפי תווית").tap();
    await page.getByLabel("שם המוצר").fill("דוגמה");
    const label = page.getByLabel("גרם פחמימות ל־100 גרם מוצר");
    await label.fill("105");
    await page.getByLabel("משקל המנה בגרמים").fill("40");
    assert.ok(await button("הוספה לארוחה").isDisabled());
    await label.fill("12,5");
    await button("הוספה לארוחה").tap();
    assert.match(await summary.innerText(), /30\.1/);
    await page.locator('a[href="#meal"]').tap();
    await button("עריכת פיתה").tap();
    await page.locator("dialog select").selectOption("");
    assert.equal(await page.locator("#portion-amount").inputValue(), "50");
    await page.locator("dialog select").selectOption({ index: 0 });
    assert.equal(await page.locator("#portion-amount").inputValue(), "0.5");
    await page.locator("dialog select").selectOption("");
    await page.locator("#portion-amount").fill("100");
    await button("עדכון המנה").tap();
    assert.match(await summary.innerText(), /55\.2/);
    await button("שמירת הארוחה").tap();
    await page.getByLabel("שם הארוחה").fill("בדיקה");
    await button("שמירה").tap();
    await page.getByText("הארוחה נשמרה בדפדפן הזה.").waitFor();
    await page.reload();
    await button("ארוחות שמורות").tap();
    await button("פתיחת הארוחה").tap();
    assert.match(await summary.innerText(), /55\.2/);
    await button("הסרת פיתה").tap();
    assert.match(await summary.innerText(), /5 גרם/);
    await button("ניקוי").tap();
    await button("ניקוי הארוחה").tap();
    await button("ארוחות שמורות").tap();
    await button("מחיקה").tap();
    await button("אישור מחיקה").tap();
    await page.getByText("עדיין אין ארוחות שמורות", { exact: false }).waitFor();
    await page.keyboard.press("Escape");
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await fit();
    }
    await page.getByLabel("חיפוש מזון").fill("אורז לבן");
    await page.getByRole("button", { name: /אורז לבן מבושל/ }).click();
    await button("הגדלת כמות").click();
    await button("הוספה לארוחה").click();
    assert.match(await summary.innerText(), /65\.9/);
    await button("חלוקת מתכון למנות").click();
    await page.getByLabel("שם המתכון").fill("תרגיל");
    await page.getByLabel("מספר המנות במתכון").fill("2");
    await button("עדכון הארוחה").click();
    assert.match(await summary.innerText(), /32\.9/);
    await button("עריכת תרגיל").click();
    await button("לפי משקל").click();
    await page.getByLabel("משקל התבשיל המוכן ללא הכלי בגרמים").fill("300");
    await page.getByLabel("משקל המנה בגרמים").fill("100");
    await button("עדכון הארוחה").click();
    assert.match(await summary.innerText(), /22 גרם/);
    await button("כתיבה או הכתבה").click();
    await page.getByLabel("מה אכלתם?").fill("חצי פיתה ובננה");
    await button("זיהוי מזונות").click();
    await page.locator("dialog").getByRole("button", { name: /חצי פיתה/ }).click();
    assert.match(await summary.innerText(), /22 גרם/);
    await button("אישור והוספה לארוחה").click();
    await button("סיום").click();
    assert.match(await summary.innerText(), /47\.1/);
    for (const [phrase, name, amount, expected] of [
      ["כוס אורז וחצי פיתה", "פיתה", "0.5", /72\.2/],
      ["100 גרם אורז לבן לא מבושל", "אורז לבן יבש", "100", /150\.9/],
    ] as const) {
      await button("כתיבה או הכתבה").click();
      await page.getByLabel("מה אכלתם?").fill(phrase);
      await button("זיהוי מזונות").click();
      await page.locator("dialog button strong").filter({hasText:name}).click();
      assert.equal(await page.locator("#portion-amount").inputValue(), amount);
      await button("אישור והוספה לארוחה").click();
      await button("סיום").click();
      assert.match(await summary.innerText(), expected);
    }
    // Pass the browser fixture as source so tsx does not inject class-name helpers.
    await page.evaluate(`
      Object.defineProperty(window, "SpeechRecognition", { value: class {
        lang = "";
        start() {
          if (this.lang !== "he-IL") throw Error("wrong language");
          this.onresult({ results: [[{ transcript: "חצי כוס אורז" }]] });
          this.onend();
        }
      } });
    `);
    await button("כתיבה או הכתבה").click();
    await button("הכתבה בעברית").click();
    await page.locator("dialog").getByRole("button", { name: /79 גרם/ }).waitFor();
    await page.keyboard.press("Escape");
    assert.match(await summary.innerText(), /150\.9/);
    await page.getByRole("link", { name: "תרגול עם תמונות" }).click();
    await page.getByLabel("ההערכה שלי בגרם פחמימות").fill("25");
    await button("בדיקת ההערכה").click();
    await page.locator("main details summary").click();
    await page.locator('a[href*="omnipod-5/practice"]').click();
    await page.getByText(/31 גרם פחמימות בתרגיל/).waitFor();
    for (const key of ["bolus", "carbs", "3", "1", "accept", "review", "confirm"]) {
      await page.locator(`button[data-control="${key}"][data-glow=true]`).click();
    }
    await page.locator(".finish-lesson").waitFor();
    assert.deepEqual(errors, []);
    console.log("ok   carbohydrate calculator, local meals and mobile layout");
  } finally {
    await page.close();
  }
}
