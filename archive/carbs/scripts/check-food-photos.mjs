// Optional network check against a running site. Uses only a synthetic nutrition
// label and the project's own exercise photos. No microphone or patient data.
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";

const base = process.argv[2] || "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
try {
  const page = await browser.newPage({ locale: "he-IL", viewport: { width: 375, height: 812 } });
  page.setDefaultTimeout(90000);
  const requests = [];
  const errors = [];
  page.on("request", req => { if (/^https?:/.test(req.url())) requests.push(req); });
  page.on("pageerror", error => errors.push(error.message));
  const button = name => page.getByRole("button", { name, exact: true });
  const dialog = page.locator("dialog");
  const file = dialog.locator("input[type=file]");
  await page.goto(base + "/carbs");
  await page.locator("#foods li").first().waitFor();
  assert.ok(!requests.some(r => /\/runtime\/|\.onnx|\.traineddata|plate-worker/.test(r.url())));
  const first = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(r => /featured\..*webp/.test(r.name)).map(r => r.encodedBodySize));
  console.log("Initial catalog image bytes", first);
  assert.ok(first.length === 1 && first[0] < 30000);
  const png = await page.evaluate(() => {
    const image = document.createElement("canvas");
    image.width = 900;
    image.height = 420;
    const ctx = image.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, image.width, image.height);
    ctx.fillStyle = "black";
    ctx.font = "bold 46px Arial";
    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ["סימון תזונתי ל-100 גרם", "אנרגיה  234", "פחמימות  34.5", "מתוכן סוכרים  10", "חלבונים  11"]
      .forEach((line, i) => ctx.fillText(line, 825, 70 + 74 * i));
    return image.toDataURL().split(",")[1];
  });
  await button("סריקת תווית").click();
  await file.setInputFiles({ name: "sample.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await button("34.5 גרם").waitFor();
  assert.equal(await button("10 גרם").count(), 0);
  await button("34.5 גרם").click();
  assert.equal(await page.getByLabel("גרם פחמימות ל־100 גרם מוצר").inputValue(), "34.5");
  await page.keyboard.press("Escape");
  console.log("Hebrew OCR read the carbohydrate row");
  for (const [i, foods] of [[0, ["בננה", "תפוח עץ"]], [3, ["ברוקולי", "חזה עוף", "אורז לבן"]]]) {
    await button("צילום צלחת").click();
    await file.setInputFiles(`src/app/carbs/images/meal-${i}.webp`);
    for (const food of foods) await dialog.getByRole("button", { name: new RegExp(food) }).first().waitFor();
    assert.equal(await page.locator("#meal li").count(), 0);
    await dialog.getByRole("button", { name: new RegExp(foods[0]) }).first().click();
    await button("אישור והוספה לארוחה").waitFor();
    await page.keyboard.press("Escape");
    console.log("Photo suggestions include", foods);
  }
  assert.equal(await page.locator("#meal li").count(), 0);
  assert.deepEqual(requests.filter(r => !["GET", "HEAD", "OPTIONS"].includes(r.method())).map(r => r.method()), []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
