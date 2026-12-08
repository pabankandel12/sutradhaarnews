import { NewsImage } from "@/components/news-image";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ApiHttpError, publicApi } from "@/lib/api";
import { galleryDate, galleryPhotoCount, type Gallery } from "@/lib/galleries";
import { decodeRouteSegment } from "@/lib/route-segment";
import styles from "../gallery.module.css";

async function getGallery(slug: string) {
  try {
    return await publicApi<Gallery>(`/galleries/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof ApiHttpError && error.status === 404) notFound();
    throw error;
  }
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const gallery = await getGallery(decodeRouteSegment((await params).slug));
  const date = galleryDate(gallery.publishedAt);
  return (
    <>
      <Header />
      <main id="main-content" className="container inner-page">
        <header className="archive-header">
          <span>फोटो ग्यालरी</span>
          <h1>{gallery.title}</h1>
          {gallery.description && <p>{gallery.description}</p>}
          <ul className={styles.metadata}>
            <li>{galleryPhotoCount(gallery.items.length)}</li>
            {gallery.photographer && <li>तस्बिर: {gallery.photographer}</li>}
            {date && gallery.publishedAt && (
              <li>
                <time dateTime={gallery.publishedAt}>{date}</time>
              </li>
            )}
          </ul>
        </header>
        <div className={styles.grid}>
          {gallery.items.map((item) => {
            const caption = item.caption || item.media.caption;
            return (
              <figure key={item.id} className={styles.figure}>
                <NewsImage
                  src={item.media.deliveryUrl || item.media.url}
                  alt={
                    item.media.altText ||
                    (caption ? "" : item.media.title || gallery.title)
                  }
                />
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
