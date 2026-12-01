import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { NewsImage } from "@/components/news-image";
import { apiArticleToStory, type Story } from "@/lib/content";
import {
  type ApiArticle,
  type ApiCategory,
  type ApiHeadline,
  publicApi,
} from "@/lib/api";
import { AdSlot } from "@/components/ad-slot";
import styles from "./editorial.module.css";

export const dynamic = "force-dynamic";
type HomeSection = {
  id: string;
  name: string;
  title?: string;
  type: string;
  items: { article: ApiArticle }[];
};
const href = (story: Story) => `/news/${story.slug || story.id}`;
function Meta({ story }: { story: Story }) {
  return (
    <div className="meta">
      <span>{story.author || "सूत्रधार संवाददाता"}</span>
      <time>{story.time}</time>
    </div>
  );
}
function StoryCard({ story }: { story: Story }) {
  return (
    <article className="story-card">
      <Link href={href(story)}>
        <NewsImage src={story.image} alt={story.title} />
      </Link>
      <div>
        <span className="text-category">{story.category}</span>
        <h3>
          <Link href={href(story)}>{story.title}</Link>
        </h3>
        <Meta story={story} />
      </div>
    </article>
  );
}
function CategoryShelf({
  category,
  stories,
  reverse = false,
}: {
  category: ApiCategory;
  stories: Story[];
  reverse?: boolean;
}) {
  if (!stories.length) return null;
  const [lead, ...supporting] = stories;
  return (
    <section
      className={`container category-shelf${reverse ? " shelf-reverse" : ""}${["manoranjan", "pradesh"].includes(category.slug) ? " shelf-visual" : ""}`}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">विषयगत समाचार</span>
          <h2>{category.name}</h2>
        </div>
        <Link href={`/category/${category.slug}`}>सबै समाचार</Link>
      </div>
      <div className="category-shelf-grid">
        <article className="category-feature">
          <Link href={href(lead)}>
            <NewsImage src={lead.image} alt={lead.title} />
          </Link>
          <div>
            <span className="text-category">{lead.category}</span>
            <h3>
              <Link href={href(lead)}>{lead.title}</Link>
            </h3>
            {lead.summary && <p>{lead.summary}</p>}
            <Meta story={lead} />
          </div>
        </article>
        <div className="category-briefs">
          {supporting.map((story) => (
            <article className="category-brief" key={story.id}>
              <Link href={href(story)}>
                <NewsImage src={story.image} alt={story.title} />
              </Link>
              <div>
                <h3>
                  <Link href={href(story)}>{story.title}</Link>
                </h3>
                <Meta story={story} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default async function Home() {
  const [articles, sections, headlines, popular, categories] =
    await Promise.all([
      publicApi<ApiArticle[]>("/articles/public"),
      publicApi<HomeSection[]>("/homepage").catch(() => []),
      publicApi<ApiHeadline[]>("/headline/public").catch(() => []),
      publicApi<ApiArticle[]>("/articles/public/popular?limit=5").catch(
        () => [],
      ),
      publicApi<ApiCategory[]>("/categories"),
    ]);
  const pinned =
    sections
      .find((section) => section.type === "HERO")
      ?.items.map((item) => item.article) || [];
  const ordered = [...pinned, ...articles].filter(
    (article, index, list) =>
      list.findIndex((item) => item.id === article.id) === index,
  );
  const stories = ordered.map(apiArticleToStory),
    [lead, ...side] = stories;
  const latest = articles
    .filter((article) => article.id !== lead?.id)
    .slice(0, 4)
    .map(apiArticleToStory);
  const trending = (popular.length ? popular : articles.slice(0, 5)).map(
    apiArticleToStory,
  );
  const videos = articles
    .filter((article) => article.type === "VIDEO")
    .slice(0, 3)
    .map(apiArticleToStory);
  const primary = headlines.find((item) => item.isBreaking) || headlines[0];
  const opinions = articles
    .filter((article) => article.type === "OPINION")
    .slice(0, 3);
  return (
    <>
      <Header />
      <main id="main-content" className={styles.home}>
        {primary && (
          <div className="breaking">
            <div className="container breaking-inner">
              <strong>
                {primary.isBreaking ? "मुख्य अपडेट" : "समाचार शीर्षक"}
              </strong>
              <Link href={primary.url || "/category/samachar"}>
                {primary.title}
              </Link>
            </div>
          </div>
        )}
        <div className="container">
          <AdSlot placement="HEADER" />
        </div>
        {lead ? (
          <>
            <section className="container front-page">
              <div className="edition-heading">
                <span className="eyebrow">सम्पादकीय छनोट</span>
                <span>प्रमुख समाचार</span>
              </div>
              <div className="hero-grid">
                <article className="lead-card">
                  <Link href={href(lead)}>
                    <div className="image-wrap">
                      <NewsImage
                        src={lead.image}
                        alt={lead.title}
                        loading="eager"
                        fetchPriority="high"
                      />
                    </div>
                  </Link>
                  <div className="lead-story-copy">
                    <span className="text-category">{lead.category}</span>
                    <h1>
                      <Link href={href(lead)}>{lead.title}</Link>
                    </h1>
                    {lead.summary && <p>{lead.summary}</p>}
                    <Meta story={lead} />
                  </div>
                </article>
                <div className="front-rail">
                  <div className="rail-heading">
                    <span className="eyebrow">न्युजरुमबाट</span>
                    <h2>नजरमा रहेका खबर</h2>
                  </div>
                  <div className="side-stories">
                    {side.slice(0, 2).map((story) => (
                      <article className="side-card" key={story.id}>
                        <Link href={href(story)}>
                          <NewsImage src={story.image} alt={story.title} />
                          <span className="text-category">
                            {story.category}
                          </span>
                          <h2>{story.title}</h2>
                        </Link>
                        <Meta story={story} />
                      </article>
                    ))}
                  </div>
                  <aside className="trending">
                    <div className="section-heading compact">
                      <h2>चर्चामा</h2>
                      <span>लोकप्रिय समाचार</span>
                    </div>
                    {trending.slice(0, 3).map((story) => (
                      <article key={story.id}>
                        <span className="text-category">{story.category}</span>
                        <h3>
                          <Link href={href(story)}>{story.title}</Link>
                        </h3>
                        <time>{story.time}</time>
                      </article>
                    ))}
                    <Link className="text-link" href="/search">
                      थप समाचार खोज्नुहोस्
                    </Link>
                  </aside>
                </div>
              </div>
            </section>
            {latest.length > 0 && (
              <section className="latest-section">
                <div className="container section">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">निरन्तर खबर</span>
                      <h2>ताजा अपडेट</h2>
                    </div>
                    <Link href="/category/samachar">सबै समाचार</Link>
                  </div>
                  <div className="latest-grid">
                    {latest.map((story) => (
                      <StoryCard key={story.id} story={story} />
                    ))}
                  </div>
                </div>
              </section>
            )}
            {opinions.length > 0 && (
              <section className="voices-section">
                <div className="container section">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">फरक दृष्टिकोण</span>
                      <h2>विचार र विश्लेषण</h2>
                    </div>
                    <Link href="/category/bichar">सबै विचार</Link>
                  </div>
                  <div className="voices-grid">
                    {opinions.map((article) => (
                      <article className="voice-card" key={article.id}>
                        <span className="voice-mark" aria-hidden="true">
                          “
                        </span>
                        <h3>
                          <Link href={`/news/${article.slug}`}>
                            {article.title}
                          </Link>
                        </h3>
                        {article.excerpt && <p>{article.excerpt}</p>}
                        <div className="voice-author">
                          {article.author.avatarUrl ? (
                            <NewsImage
                              src={article.author.avatarUrl}
                              alt={article.author.name}
                            />
                          ) : (
                            <span className="voice-avatar">
                              {article.author.name.slice(0, 1)}
                            </span>
                          )}
                          <div>
                            <strong>{article.author.name}</strong>
                            <span>विचार</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
            {sections
              .filter(
                (section) =>
                  !["HERO", "LATEST", "TRENDING", "VIDEO"].includes(
                    section.type,
                  ),
              )
              .map((section) => {
                const items = section.items.map((item) =>
                  apiArticleToStory(item.article),
                );
                return items.length ? (
                  <section
                    key={section.id}
                    className={
                      section.type === "OPINION"
                        ? "opinion-section"
                        : "curated-section"
                    }
                  >
                    <div className="container section">
                      <div className="section-heading">
                        <div>
                          <span className="eyebrow">न्युजरुमबाट</span>
                          <h2>{section.title || section.name}</h2>
                        </div>
                      </div>
                      <div className="latest-grid">
                        {items.slice(0, 4).map((story) => (
                          <StoryCard story={story} key={story.id} />
                        ))}
                      </div>
                    </div>
                  </section>
                ) : null;
              })}
            <div className="category-shelves">
              {categories.map((category, index) => (
                <CategoryShelf
                  key={category.id}
                  category={category}
                  reverse={index % 2 === 1}
                  stories={articles
                    .filter(
                      (article) => article.category.slug === category.slug,
                    )
                    .slice(0, 4)
                    .map(apiArticleToStory)}
                />
              ))}
            </div>
            {videos.length > 0 && (
              <section className="video-section">
                <div className="container section">
                  <div className="section-heading light">
                    <div>
                      <span className="eyebrow">दृश्यमा समाचार</span>
                      <h2>भिडियो</h2>
                    </div>
                  </div>
                  <div className="video-grid">
                    {videos.map((story) => (
                      <article key={story.id}>
                        <Link href={href(story)}>
                          <div className="video-image">
                            <NewsImage src={story.image} alt={story.title} />
                            <span className="play" aria-label="भिडियो समाचार">
                              ▶
                            </span>
                          </div>
                          <span className="text-category">
                            {story.category}
                          </span>
                          <h3>{story.title}</h3>
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        ) : (
          <section className="container inner-page">
            <div className="empty-state">
              <span className="eyebrow">सूत्रधार न्यूज</span>
              <h1>समाचार प्रकाशनको तयारीमा</h1>
              <p>प्रकाशित समाचार यहाँ देखिनेछ।</p>
              <Link className="text-link" href="/gallery">
                फोटो ग्यालरी हेर्नुहोस्
              </Link>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
