// Local browser regression. All account and ad requests are mocked.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.WEB_TEST_URL || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL,
  });
  try {
    const page = await browser.newPage();
    const name = "आरती श्रेष्ठ";
    const email =
      "a-very-long-address-for-responsive-layout-testing@reader.example.com";
    let unavailable = true;
    await page.addInitScript(() => {
      if (!sessionStorage.getItem("seeded-profile-fixture")) {
        localStorage.setItem("sutradhaar_reader_token", "profile-fixture");
        sessionStorage.setItem("seeded-profile-fixture", "1");
      }
    });
    await page.route("**/api/v1/**", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith("/auth/me"))
        return unavailable
          ? route.fulfill({ status: 503, json: {} })
          : route.fulfill({ json: { name, email } });
      return route.fulfill({
        json: path.endsWith("/ads/popup") ? { ad: null } : [],
      });
    });
    await page.goto(base + "/profile");
    await page
      .getByRole("heading", { name: "खाता लोड हुन सकेन", exact: true })
      .waitFor();
    unavailable = false;
    await page.getByRole("button", { name: "पुनः प्रयास गर्नुहोस्" }).click();
    await page.getByRole("heading", { name, exact: true, level: 1 }).waitFor();
    const main = page.getByRole("main");
    assert.equal(await main.getByText(email, { exact: true }).count(), 1);
    for (const [label, href] of [
      ["मुख्य समाचार", "/"],
      ["समाचार खोज्नुहोस्", "/search"],
      ["फोटो ग्यालरी", "/gallery"],
    ]) {
      assert.equal(
        await main
          .getByRole("link", { name: new RegExp(label) })
          .getAttribute("href"),
        href,
      );
    }
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
        `horizontal overflow at ${width}`,
      );
      if (process.env.PROFILE_SCREENSHOT_DIR && [1440, 390].includes(width))
        await page.screenshot({
          path: `${process.env.PROFILE_SCREENSHOT_DIR}/profile-${width}.png`,
        });
    }
    await main.getByRole("button", { name: "लगआउट" }).click();
    await page.waitForURL(base + "/");
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("sutradhaar_reader_token"),
      ),
      null,
    );
    console.log(
      "PASS: reader profile recovery, account summary, shortcuts, sign-out, and four viewport widths.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
