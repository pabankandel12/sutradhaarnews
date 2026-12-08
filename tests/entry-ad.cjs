// Popup endpoint and creative are mocked; article pages use existing local data.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.WEB_TEST_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.PLAYWRIGHT_CHANNEL,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 660 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let requests = 0,
      broken = false;
    await context.route("**/api/v1/ads/popup", (route) => {
      requests++;
      return route.fulfill({
        json: {
          ad: {
            id: "valid",
            name: "Fixture sponsor",
            imageUrl: base + (broken ? "/absent-creative.jpg" : "/logo.png"),
            targetUrl: "https://example.com/offer",
          },
        },
      });
    });
    await page.goto(base + "/login");
    const dialog = page.getByRole("dialog", { name: "विज्ञापन" });
    await dialog.waitFor();
    assert.equal(
      await dialog.getByRole("link").getAttribute("rel"),
      "sponsored noopener noreferrer",
    );
    const bounds = await dialog.boundingBox();
    assert.ok(
      bounds.x >= 0 &&
        bounds.y >= 0 &&
        bounds.x + bounds.width <= 375 &&
        bounds.y + bounds.height <= 660,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    const seenRequests = requests;
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await dialog.count(), 0);
    assert.equal(requests, seenRequests);
    assert.deepEqual(errors, []);
    const other = await context.newPage();
    broken = true;
    await context.route("**/absent-creative.jpg", (route) =>
      route.fulfill({ status: 404 }),
    );
    await other.goto(base + "/login", { waitUntil: "networkidle" });
    assert.equal(await other.locator("dialog[open]").count(), 0);
    assert.equal(
      await other.evaluate(() =>
        sessionStorage.getItem("sutradhaar_entry_ad_seen"),
      ),
      null,
    );
    console.log(
      "Entry popup passed: mobile sizing, Escape, once per tab, safe link, and broken-creative fallback.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
