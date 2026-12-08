import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { StoryList } from "@/components/story-list";
import { apiArticleToStory } from "@/lib/content";
import { ApiArticle, ApiCategory, ApiPage, publicApi } from "@/lib/api";
import { decodeRouteSegment } from "@/lib/route-segment";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug: segment } = await params,
    { page = "1" } = await searchParams;
  const slug = decodeRouteSegment(segment);
  const requested = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;
  const pageNumber = Number.isSafeInteger(requested) && requested >= 1 && requested <= 1_000_000 ? requested : 1;
  const href = `/category/${encodeURIComponent(slug)}`;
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
  const lastPage = Math.max(1, result.meta.totalPages);
  if (pageNumber > lastPage)
    redirect(lastPage === 1 ? href : `${href}?page=${lastPage}`);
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
              <nav className="pagination" aria-label="समाचार पृष्ठहरू">
                {pageNumber > 1 && <Link href={pageNumber === 2 ? href : `${href}?page=${pageNumber - 1}`}>अघिल्लो</Link>}
                <span>
                  पृष्ठ {result.meta.page} / {result.meta.totalPages}
                </span>
                {pageNumber < lastPage && <Link href={`${href}?page=${pageNumber + 1}`}>अर्को</Link>}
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
