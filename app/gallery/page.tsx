import { NewsImage } from "@/components/news-image";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { publicApi } from "@/lib/api";
import { galleryPhotoCount, type Gallery } from "@/lib/galleries";
import styles from "./gallery.module.css";

export default async function GalleryIndex() {
  const galleries = await publicApi<Gallery[]>("/galleries", {
    cache: "no-store",
  });
  return (
    <>
      <Header />
      <main id="main-content" className="container inner-page">
        <header className="archive-header">
          <span>दृश्य समाचार</span>
          <h1>फोटो ग्यालरी</h1>
          <p>समाचारका तस्बिरहरू एकै ठाउँमा।</p>
        </header>
        {galleries.length ? (
          <div className={styles.grid}>
            {galleries.map((gallery) => {
              const cover = gallery.items[0]?.media;
              return (
                <article key={gallery.id} className={styles.card}>
                  <Link href={`/gallery/${encodeURIComponent(gallery.slug)}`}>
                    <NewsImage
                      className={styles.cover}
                      src={cover?.deliveryUrl || cover?.url}
                      alt=""
                    />
                    <div className={styles.cardText}>
                      <span>{galleryPhotoCount(gallery.items.length)}</span>
                      <h2>{gallery.title}</h2>
                      {gallery.description && <p>{gallery.description}</p>}
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <h2>अहिले प्रकाशित फोटो ग्यालरी छैन</h2>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
