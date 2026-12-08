// Run the web app against public-api-fixture.cjs for this regression.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.WEB_TEST_URL || "http://localhost:3000";
(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL });
  try {
    const page = await browser.newPage();
    await page.goto(base + "/");
    await page.getByRole("heading", { name: "सम्पादकले छानेका चर्चित खबर" }).waitFor();
    assert.equal(await page.getByRole("heading", { name: "ताजा अपडेट", exact: true }).count(), 0);
    assert.equal(await page.locator('[data-section="legacy-hero"]').count(), 0);
    const first = await page.locator("main [data-section]").evaluateAll((sections) => sections.slice(0, 4).map((section) => section.dataset.section));
    assert.deepEqual(first, ["automatic-latest", "automatic-opinion", "trending", "curated"]);
    assert.equal(await page.locator('[data-section="automatic-latest"] [data-layout="FEATURED"] article').count(), 4);
    assert.equal(await page.locator('[data-section="curated"] [data-layout="GRID"]').count(), 1);
    await page.getByRole("navigation", { name: "मुख्य नेभिगेसन" }).getByRole("link", { name: "समाज", exact: true }).waitFor();
    assert.equal(await page.getByRole("navigation", { name: "मुख्य नेभिगेसन" }).getByRole("link", { name: "राजनीति", exact: true }).count(), 0);
    await page.goto(base + "/category/samaj");
    const pagination = page.getByRole("navigation", { name: "समाचार पृष्ठहरू" });
    assert.equal(await pagination.getByRole("link", { name: "अघिल्लो" }).count(), 0);
    await pagination.getByRole("link", { name: "अर्को" }).click();
    await page.waitForURL("**/category/samaj?page=2");
    await pagination.getByRole("link", { name: "अघिल्लो" }).waitFor();
    assert.equal(await pagination.getByRole("link", { name: "अर्को" }).count(), 0);
    await page.goto(base + "/category/samaj?page=9");
    await page.waitForURL("**/category/samaj?page=2");
    await page.getByText("समुदायको खबर 21", { exact: true }).waitFor();
    await page.goto(base + "/gallery");
    await page.getByRole("link", { name: /समुदायका तस्बिर/ }).click();
    await page.getByText("समुदायको पहिलो तस्बिर", { exact: true }).waitFor();
    assert.equal((await page.goto(base + "/gallery/missing")).status(), 404);
    const sitemap = await page.request.get(base + "/sitemap.xml");
    assert.equal(sitemap.status(), 200);
    assert.ok((await sitemap.text()).includes("/gallery/" + encodeURIComponent("फोटो-कथा")));
    console.log("PASS: archive pagination boundaries, out-of-range redirect, Nepali gallery URL, caption, 404, and sitemap.");
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
