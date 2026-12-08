import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AdSlot } from "@/components/ad-slot";
import {
  HomepageSection,
  type HomeSection,
} from "@/components/homepage-section";
import {
  type ApiArticle,
  type ApiCategory,
  type ApiHeadline,
  publicApi,
} from "@/lib/api";
import styles from "./editorial.module.css";

export const dynamic = "force-dynamic";
type HomepageLayout = { sections: HomeSection[]; configuredTypes: string[] };
const defaults: HomeSection[] = [
  { id: "automatic-latest", name: "मुख्य समाचार", type: "LATEST", items: [] },
  {
    id: "automatic-opinion",
    name: "विचार र विश्लेषण",
    type: "OPINION",
    items: [],
  },
  { id: "automatic-trending", name: "चर्चामा", type: "TRENDING", items: [] },
  {
    id: "automatic-category",
    name: "विषयगत समाचार",
    type: "CATEGORY",
    items: [],
  },
  { id: "automatic-video", name: "भिडियो", type: "VIDEO", items: [] },
];

function visibleSections(layout: HomepageLayout) {
  // Retain the old lead block in the CMS, but do not render it unless an editor
  // explicitly saves it with one of the new layouts.
  const ordered = layout.sections.filter(
    (section) => section.type !== "HERO" || section.settings?.layout,
  );
  const types = new Set(layout.configuredTypes);
  for (const section of defaults) {
    if (types.has(section.type)) continue; // An inactive configured section must stay hidden.
    if (section.type === "LATEST") ordered.unshift(section);
    else if (section.type === "OPINION") {
      const newsIndex = ordered.findIndex((item) => item.type === "LATEST");
      ordered.splice(newsIndex + 1, 0, section);
    } else ordered.push(section);
  }
  return ordered;
}

export default async function Home() {
  const [articles, layout, headlines, popular, categories] = await Promise.all([
    publicApi<ApiArticle[]>("/articles/public/landing"),
    publicApi<HomepageLayout>("/homepage/layout", { cache: "no-store" }),
    publicApi<ApiHeadline[]>("/headline/public").catch(() => []),
    publicApi<ApiArticle[]>("/articles/public/popular?limit=6").catch(() => []),
    publicApi<ApiCategory[]>("/categories"),
  ]);
  const primary = headlines.find((item) => item.isBreaking) || headlines[0];
  const entries = visibleSections(layout);
  const automatic: Record<string, ApiArticle[]> = {
    LATEST: articles,
    OPINION: articles.filter(({ type }) => type === "OPINION"),
    TRENDING: popular.length ? popular : articles,
    VIDEO: articles.filter(({ type }) => type === "VIDEO"),
  };
  return (
    <>
      <Header />
      <main id="main-content" className={styles.home}>
        <h1 className="sr-only">सूत्रधार न्यूज</h1>
        {primary && (
          <div className="breaking">
            <div className="container breaking-inner">
              <strong>
                {primary.isBreaking ? "मुख्य अपडेट" : "समाचार शीर्षक"}
              </strong>
              <Link href={primary.url || "/search"}>{primary.title}</Link>
            </div>
          </div>
        )}
        <div className="container">
          <AdSlot placement="HEADER" />
        </div>
        {entries.map((section) => {
          const picks = section.items.map(({ article }) => article);
          return (
            <HomepageSection
              key={section.id}
              section={section}
              articles={picks.length ? picks : (automatic[section.type] ?? [])}
              categoryGroups={
                section.type === "CATEGORY" && !picks.length
                  ? categories.map((category) => ({
                      category,
                      articles: articles.filter(
                        (article) => article.category.id === category.id,
                      ),
                    }))
                  : undefined
              }
            />
          );
        })}
        {!articles.length && !entries.some((item) => item.items.length) && (
          <div className="container inner-page">
            <div className="empty-state">
              <h2>समाचार प्रकाशनको तयारीमा</h2>
              <p>प्रकाशित समाचार यहाँ देखिनेछ।</p>
              <Link href="/gallery">फोटो ग्यालरी हेर्नुहोस्</Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
