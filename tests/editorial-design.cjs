/* Read-only QA against a public API or public-api-fixture.cjs. Requires Playwright in NODE_PATH. */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.WEB_TEST_URL || "http://localhost:3102";
const api = process.env.API_TEST_URL || "http://localhost:4000/api/v1";
(async () => {
  const response = await fetch(`${api}/articles/public/page?limit=1`);
  assert.equal(response.status, 200, "Published article API must be available");
  const { data } = await response.json();
  assert.ok(data.length, "Published content is required for visual QA");
  const article = data[0];
  const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const routes = [
      "/",
      `/category/${article.category.slug}`,
      `/news/${article.slug}`,
      "/search",
      "/gallery",
      "/login",
      "/register",
    ];
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const route of routes) {
        const result = await page.goto(base + route);
        assert.equal(result.status(), 200, `${route} at ${width}`);
        await page.locator("h1").first().waitFor();
        assert.equal(
          await page.locator("h1").count(),
          1,
          `One primary heading: ${route}`,
        );
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          ),
          false,
          `No horizontal overflow: ${route} at ${width}`,
        );
        assert.equal(await page.locator("#main-content").count(), 1);
        if (route === "/" && [1440, 390].includes(width)) {
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 800) {
              window.scrollTo(0, y);
              await new Promise((resolve) => setTimeout(resolve, 100));
            }
            window.scrollTo(0, 0);
          });
          await page.waitForTimeout(1200);
          await page.screenshot({
            path: `/private/tmp/newsroom-home-${width}.png`,
            fullPage: true,
          });
          await page.screenshot({
            path: `/private/tmp/newsroom-home-preview-${width}.png`,
          });
        }
        if (route.startsWith("/news") && width === 1440)
          await page.screenshot({
            path: "/private/tmp/newsroom-article-desktop.png",
            fullPage: true,
          });
      }
    }
    await page.goto(base + "/");
    await page.getByRole("button", { name: "मेनु खोल्नुहोस्", exact: true }).click();
    assert.equal(
      await page
        .getByRole("button", { name: "मेनु बन्द गर्नुहोस्", exact: true })
        .getAttribute("aria-expanded"),
      "true",
    );
    await page.keyboard.press("Escape");
    assert.equal(
      await page
        .getByRole("button", { name: "मेनु खोल्नुहोस्", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await page.goto(base + `/news/${article.slug}`);
    const size = page.getByRole("button", {
      name: "समाचारको अक्षर ठूलो बनाउनुहोस्",
    });
    await size.click();
    assert.equal(await size.getAttribute("aria-pressed"), "true");
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 28 populated route/viewport checks, unique headings, skip-link targets, mobile menu/Escape, article text-size control, and no client runtime exceptions.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
