import Link from "next/link";
import { NewsImage } from "@/components/news-image";
import type { ApiArticle, ApiCategory } from "@/lib/api";
import { apiArticleToStory } from "@/lib/content";
import styles from "./homepage-section.module.css";

const limits = { FEATURED: 4, GRID: 4, LIST: 6, VOICES: 3 } as const;
type Layout = keyof typeof limits;
export type HomeSection = {
  id: string;
  name: string;
  title?: string | null;
  type: string;
  settings?: { layout?: string } | null;
  items: { article: ApiArticle }[];
};
type Group = { category: ApiCategory; articles: ApiArticle[] };
const eyebrow: Record<string, string> = {
  LATEST: "निरन्तर खबर",
  OPINION: "फरक दृष्टिकोण",
  TRENDING: "पाठकको रोजाइ",
  CATEGORY: "विषय अनुसार",
  VIDEO: "दृश्यमा समाचार",
};
function defaultLayout(type: string): Layout {
  return type === "OPINION"
    ? "VOICES"
    : type === "TRENDING"
      ? "LIST"
      : type === "VIDEO" || type === "CUSTOM"
        ? "GRID"
        : "FEATURED";
}

function NewsCards({
  articles,
  layout,
  grouped,
  priority = false,
}: {
  articles: ApiArticle[];
  layout: Layout;
  grouped: boolean;
  priority?: boolean;
}) {
  const Heading = grouped ? "h4" : "h3";
  const cards = articles.slice(0, limits[layout]).map((article, i) => {
    const story = apiArticleToStory(article);
    const lead = layout === "FEATURED" && i === 0;
    return (
      <article key={article.id} className={lead ? styles.lead : undefined}>
        <Link
          className={styles.cardLink}
          href={"/news/" + encodeURIComponent(article.slug || article.id)}
        >
          {layout === "LIST" ? (
            <span className={styles.number} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
          ) : layout === "VOICES" ? (
            <span className={styles.quote} aria-hidden="true">
              “
            </span>
          ) : (
            <div className={styles.image}>
              <NewsImage
                src={story.image}
                alt=""
                loading={priority && lead ? "eager" : "lazy"}
                fetchPriority={priority && lead ? "high" : undefined}
              />
              {article.type === "VIDEO" && (
                <span className={styles.play} aria-label="भिडियो">
                  ▶
                </span>
              )}
            </div>
          )}
          <div className={styles.copy}>
            {layout !== "LIST" && layout !== "VOICES" && (
              <span className={styles.meta}>{story.category}</span>
            )}
            <Heading>{story.title}</Heading>
            {(lead || layout === "VOICES") && story.summary && (
              <p>{story.summary}</p>
            )}
            <span className={styles.byline}>
              {layout === "VOICES" ? story.author : story.time}
            </span>
          </div>
        </Link>
      </article>
    );
  });
  return (
    <div
      className={`${styles.cards} ${styles[layout]}`}
      data-layout={layout}
      data-count={cards.length}
    >
      {layout === "FEATURED" && cards.length > 1 ? (
        <>
          {cards[0]}
          <div className={styles.rail}>{cards.slice(1)}</div>
        </>
      ) : (
        cards
      )}
    </div>
  );
}

export function HomepageSection({
  section,
  articles,
  categoryGroups,
}: {
  section: HomeSection;
  articles: ApiArticle[];
  categoryGroups?: Group[];
}) {
  const groups = categoryGroups?.filter((group) => group.articles.length);
  if (!articles.length && !groups?.length) return null;
  const choice = section.settings?.layout;
  const layout =
    choice && Object.hasOwn(limits, choice)
      ? (choice as Layout)
      : defaultLayout(section.type);
  const title = section.title || section.name;
  const label =
    title === "ताजा अपडेट" && section.type === "LATEST"
      ? "मुख्य समाचार"
      : title;
  const labelId = "edition-section-" + section.id;
  return (
    <section
      className={`${styles.section} ${layout === "VOICES" ? styles.tinted : ""}`}
      aria-labelledby={labelId}
      data-section={section.id}
    >
      <div className="container">
        <header className={styles.heading}>
          <div>
            <span>{eyebrow[section.type] || "न्युजरुमबाट"}</span>
            <h2 id={labelId}>{label}</h2>
          </div>
          {section.type === "LATEST" && (
            <Link href="/search">
              सबै समाचार <span aria-hidden="true">→</span>
            </Link>
          )}
        </header>
        {groups ? (
          groups.map(({ category, articles }) => (
            <div className={styles.category} key={category.id}>
              <header>
                <h3>{category.name}</h3>
                <Link href={"/category/" + encodeURIComponent(category.slug)}>
                  सबै समाचार <span aria-hidden="true">→</span>
                </Link>
              </header>
              <NewsCards articles={articles} layout={layout} grouped />
            </div>
          ))
        ) : (
          <NewsCards
            articles={articles}
            layout={layout}
            grouped={false}
            priority={section.type === "LATEST"}
          />
        )}
      </div>
    </section>
  );
}
