// Requires the read-only public API fixture; account and comment writes are intercepted.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.WEB_TEST_URL || "http://localhost:3000";
(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
    const existing = { id: "approved", body: "प्रकाशित प्रतिक्रिया", createdAt: "2026-12-01T09:00:00Z", user: { name: "पाठक" } };
    let account, posted, authorization, profileUnavailable = true;
    await page.route("**/api/v1/auth/**", async (route) => {
      if (route.request().url().endsWith("/register")) {
        account = route.request().postDataJSON();
        return route.fulfill({ json: { accessToken: "reader-fixture" } });
      }
      if (profileUnavailable) return route.fulfill({ status: 503, json: {} });
      return route.fulfill({ json: { id: "r", email: "reader@example.com", name: "नयाँ पाठक", role: "READER" } });
    });
    await page.route("**/api/v1/comments/article/story-0", async (route) => {
      if (route.request().method() === "POST") {
        posted = route.request().postDataJSON();
        authorization = route.request().headers().authorization;
        return route.fulfill({ status: 201, json: { ...posted, status: "PENDING" } });
      }
      return route.fulfill({ json: [existing] });
    });
    await page.goto(base + "/news/story-0");
    await page.locator(".comments").getByRole("link", { name: "नयाँ खाता बनाउनुहोस्" }).click();
    await page.locator("input[name=name]").fill("नयाँ पाठक");
    await page.locator("input[name=email]").fill("reader@example.com");
    await page.locator("input[name=password]").fill("fixture-password");
    if (await page.getByRole("checkbox").count()) await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "खाता बनाउनुहोस्", exact: true }).click();
    await page.waitForURL("**/profile");
    assert.deepEqual(account, { name: "नयाँ पाठक", email: "reader@example.com", password: "fixture-password" });
    await page.getByRole("heading", { name: "खाता लोड हुन सकेन" }).waitFor();
    profileUnavailable = false;
    await page.getByRole("button", { name: "पुनः प्रयास गर्नुहोस्" }).click();
    await page.getByRole("heading", { name: "नयाँ पाठक" }).waitFor();
    await page.goto(base + "/news/story-0");
    await page.getByRole("button", { name: "जवाफ दिनुहोस्" }).click();
    await page.getByLabel("आफ्नो प्रतिक्रिया लेख्नुहोस्").fill("यो नयाँ प्रतिक्रिया हो।");
    await page.getByRole("button", { name: "प्रतिक्रिया पठाउनुहोस्" }).click();
    await page.getByRole("status").filter({ hasText: "सम्पादकीय स्वीकृतिपछि" }).waitFor();
    assert.deepEqual(posted, { body: "यो नयाँ प्रतिक्रिया हो।", parentId: "approved" });
    assert.equal(authorization, "Bearer reader-fixture");
    assert.equal(await page.getByText("यो नयाँ प्रतिक्रिया हो।", { exact: true }).count(), 0);
    console.log("PASS: guest registration, authenticated reply, pending notice, and unpublished reply visibility.");
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
