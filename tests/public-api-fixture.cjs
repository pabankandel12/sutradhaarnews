// Read-only server for local, deterministic browser checks. No DB or external storage.
const http = require("node:http");
const category = { id: "c", slug: "samaj", name: "समाज" };
const date = "2026-12-01T06:00:00.000Z";
const media = { id: "cover", url: (process.env.FIXTURE_WEB_URL || "http://localhost:3000") + "/logo.png", title: "फोटो" };
const articles = Array.from({ length: 21 }, (_, i) => ({
  id: "story-" + i, slug: "story-" + i, title: "समुदायको खबर " + (i + 1),
  excerpt: "स्थानीय समुदायको गतिविधिबारे विवरण।",
  content: { html: "<p>यो स्थानीय परीक्षण समाचार हो।</p>", text: "यो स्थानीय परीक्षण समाचार हो।" },
  category, author: { id: "reporter", name: "संवाददाता" }, featuredImage: media,
  type: i === 19 ? "OPINION" : "ARTICLE", status: "PUBLISHED", publishedAt: date, createdAt: date, allowComments: true,
}));
const gallery = {
  id: "g", title: "समुदायका तस्बिर", slug: "फोटो-कथा", publishedAt: date,
  photographer: "फोटो डेस्क", items: [{ id: "p", caption: "समुदायको पहिलो तस्बिर", media }],
};
const port = Number(process.env.FIXTURE_API_PORT || 4011);
http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  res.setHeader("Content-Type", "application/json");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method !== "GET") return res.writeHead(405).end("{}");
  const url = new URL(req.url, "http://localhost");
  const path = decodeURIComponent(url.pathname.replace(/^\/api\/v1/, ""));
  let result = [];
  if (path === "/categories") result = [category];
  else if (["/articles/public", "/articles/public/landing", "/articles/public/sitemap"].includes(path)) result = articles;
  else if (path === "/homepage/layout") result = {
    sections: [
      { id: "legacy-hero", type: "HERO", name: "पुरानो खण्ड", items: [{ article: articles[20] }] },
      { id: "trending", type: "TRENDING", name: "सम्पादकले छानेका चर्चित खबर", settings: { layout: "LIST" }, items: [{ article: articles[20] }] },
      { id: "curated", type: "CUSTOM", name: "सम्पादकीय परीक्षण खण्ड", settings: { layout: "GRID" }, items: [{ article: articles[1] }] },
    ],
    configuredTypes: ["HERO", "TRENDING", "CUSTOM"],
  };
  else if (path === "/articles/public/page") {
    const page = Number(url.searchParams.get("page") || 1);
    const limit = Number(url.searchParams.get("limit") || 20);
    const matching = url.searchParams.get("category") && url.searchParams.get("category") !== category.slug ? [] : articles;
    result = { data: matching.slice((page - 1) * limit, page * limit), meta: { page, limit, total: matching.length, totalPages: Math.ceil(matching.length / limit) } };
  } else if (path.startsWith("/articles/public/related/") || path === "/articles/public/popular")
    result = articles.slice(1, 4);
  else if (path.startsWith("/articles/public/"))
    result = articles.find((item) => item.slug === path.split("/").pop());
  else if (path === "/galleries") result = [gallery];
  else if (path.startsWith("/galleries/")) result = path === "/galleries/" + gallery.slug ? gallery : undefined;
  else if (path === "/ads/popup") result = { ad: null };
  res.writeHead(result === undefined ? 404 : 200).end(JSON.stringify(result ?? {}));
}).listen(port, "127.0.0.1", () => console.log("Read-only public fixture listening on " + port));
