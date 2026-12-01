"use client";

import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function GalleryError({ retry }: { retry: () => void }) {
  return (
    <>
      <Header />
      <main id="main-content" className="container inner-page">
        <section className="empty-state" role="alert">
          <h1>फोटो ग्यालरी लोड हुन सकेन</h1>
          <p>केही समयपछि पुनः प्रयास गर्नुहोस्।</p>
          <button type="button" onClick={retry}>
            पुनः प्रयास गर्नुहोस्
          </button>{" "}
          <Link href="/">गृहपृष्ठ</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
