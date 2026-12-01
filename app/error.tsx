"use client";
import Link from "next/link";
export default function PortalError({ retry }: { retry: () => void }) {
  return (
    <main id="main-content" className="container inner-page">
      <section className="empty-state" role="alert">
        <h1>समाचार सेवा अहिले उपलब्ध छैन</h1>
        <p>यो अस्थायी समस्या हुन सक्छ। केही समयपछि पुनः प्रयास गर्नुहोस्।</p>
        <button type="button" onClick={retry}>
          पुनः प्रयास गर्नुहोस्
        </button>{" "}
        <Link href="/">गृहपृष्ठ</Link>
      </section>
    </main>
  );
}
