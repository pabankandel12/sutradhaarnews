"use client";
import { useState } from "react";

export function ArticleTools({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  const [large, setLarge] = useState(false);
  const share = async () => {
    try {
      if (navigator.share)
        await navigator.share({ title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setMessage("लिङ्क प्रतिलिपि भयो।");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setMessage("लिङ्क प्रतिलिपि गर्न सकिएन। ब्राउजरको ठेगाना प्रयोग गर्नुहोस्।");
    }
  };
  const resize = () => {
    const value = !large;
    setLarge(value);
    document
      .querySelector<HTMLElement>(".article-body")
      ?.style.setProperty("font-size", value ? "1.4rem" : "");
  };
  return (
    <div className="article-tools">
      <button
        type="button"
        onClick={resize}
        aria-pressed={large}
        aria-label="समाचारको अक्षर ठूलो बनाउनुहोस्"
      >
        अ<span>अ</span>
      </button>
      <button type="button" onClick={() => void share()}>
        साझा गर्नुहोस्
      </button>
      {message && (
        <div className="reader-notice" role="status">
          {message}
          <button
            type="button"
            aria-label="सूचना बन्द गर्नुहोस्"
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
