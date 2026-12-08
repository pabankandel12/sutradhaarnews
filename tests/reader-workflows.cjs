/* Playwright in NODE_PATH; browser API calls use fixtures, never production data. */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.WEB_TEST_URL || "http://127.0.0.1:3102";
(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => {
      if (
        /unhandledRejection.*AbortError|signal is aborted without reason/.test(
          message.text(),
        )
      )
        errors.push(message.text());
    });
    let loggedIn = false;
    await page.route("**/api/v1/**", async (route) => {
      const url = new URL(route.request().url()),
        path = url.pathname;
      if (path.endsWith("/auth/login")) {
        const body = route.request().postDataJSON();
        assert.deepEqual(Object.keys(body).sort(), ["email", "password"]);
        loggedIn = true;
        return route.fulfill({
          json: { accessToken: "fixture", user: { role: "READER" } },
        });
      }
      if (path.endsWith("/auth/me"))
        return route.fulfill({
          json: { sub: "reader", email: "reader@example.com", role: "READER" },
        });
      if (path.endsWith("/articles/public/page")) {
        const q = url.searchParams.get("q"),
          p = Number(url.searchParams.get("page") || 1);
        if (p === 1) assert.equal(url.searchParams.has("page"), false);
        if (q === "slow") {
          await new Promise((r) => setTimeout(r, 800));
        }
        return route.fulfill({
          json: {
            data: [
              {
                id: "a",
                slug: "test",
                title: `${q} नतिजा ${p}`,
                type: "ARTICLE",
                status: "PUBLISHED",
                category: { id: "c", name: "समाज", slug: "samaj" },
                author: { id: "u", name: "सम्पादक" },
                createdAt: "2026-11-22T00:00:00Z",
                allowComments: true,
              },
            ],
            meta: { page: p, limit: 20, total: 40, totalPages: 2 },
          },
        });
      }
      return route.fulfill({ json: [] });
    });
    await page.goto(base + "/search?q=economy");
    await page.getByText("economy नतिजा 1", { exact: true }).waitFor();
    await page.getByRole("button", { name: "अर्को", exact: true }).click();
    await page.getByText("economy नतिजा 2", { exact: true }).waitFor();
    const input = page.getByRole("textbox", { name: "समाचार खोज्नुहोस्" });
    await input.fill("slow");
    await page.waitForTimeout(400);
    await input.fill("fast");
    await page.getByText("fast नतिजा 1", { exact: true }).waitFor();
    await page.waitForTimeout(900);
    assert.equal(
      await page.getByText("slow नतिजा 1", { exact: true }).count(),
      0,
    );
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
      );
    }
    await page.goto(base + "/login");
    await page.locator("input[name=email]").fill("reader@example.com");
    await page.locator("input[name=password]").fill("fixture-password");
    await page
      .getByRole("button", { name: "लगइन गर्नुहोस्", exact: true })
      .click();
    await page.waitForURL("**/profile");
    assert.equal(loggedIn, true);
    assert.deepEqual(errors, []);
    console.log(
      "PASS: linked search query, search pagination, stale response cancellation, responsive search, and reader login DTO compatibility.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
