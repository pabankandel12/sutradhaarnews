import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { StoryList } from "@/components/story-list";
import { apiArticleToStory } from "@/lib/content";
import { ApiArticle, ApiCategory, ApiPage, publicApi } from "@/lib/api";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params,
    { page = "1" } = await searchParams;
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  // Older deployed API versions reject a string `page=1`; omit the default page
  // so category navigation remains compatible during rolling deployments.
  const pageQuery = pageNumber > 1 ? `&page=${pageNumber}` : "";
  const [categories, result] = await Promise.all([
    publicApi<ApiCategory[]>("/categories"),
    publicApi<ApiPage<ApiArticle>>(
      `/articles/public/page?category=${encodeURIComponent(slug)}${pageQuery}`,
    ),
  ]);
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const stories = result?.data.map(apiArticleToStory) || [];
  return (
    <>
      <Header />
      <main id="main-content" className="container inner-page">
        <div className="breadcrumbs">
          <a href="/">गृहपृष्ठ</a>
          <span>/</span>
          {category.name}
        </div>
        <header className="archive-header">
          <span>समाचार श्रेणी</span>
          <h1>{category.name}</h1>
          <p>
            {category.description ||
              `${category.name}सँग सम्बन्धित प्रकाशित समाचारहरू।`}
          </p>
        </header>
        <div className="content-with-sidebar">
          <div>
            {stories.length ? (
              <StoryList stories={stories} />
            ) : (
              <div className="empty-state">
                <h2>समाचार भेटिएन</h2>
                <p>यस श्रेणीमा हाल प्रकाशित समाचार छैन।</p>
              </div>
            )}
            {result && result.meta.totalPages > 1 && (
              <nav className="pagination">
                <Link
                  aria-disabled={pageNumber <= 1}
                  href={`/category/${encodeURIComponent(slug)}?page=${Math.max(1, pageNumber - 1)}`}
                >
                  अघिल्लो
                </Link>
                <span>
                  पृष्ठ {result.meta.page} / {result.meta.totalPages}
                </span>
                <Link
                  aria-disabled={pageNumber >= result.meta.totalPages}
                  href={`/category/${encodeURIComponent(slug)}?page=${Math.min(result.meta.totalPages, pageNumber + 1)}`}
                >
                  अर्को
                </Link>
              </nav>
            )}
          </div>
          <aside className="archive-aside">
            <span className="aside-label">अन्य विषयहरू</span>
            <nav
              className="archive-category-links"
              aria-label="अन्य समाचार श्रेणी"
            >
              {categories
                .filter((item) => item.id !== category.id)
                .map((item) => (
                  <Link key={item.id} href={`/category/${item.slug}`}>
                    {item.name}
                  </Link>
                ))}
            </nav>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
