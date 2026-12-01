"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { StoryList } from "@/components/story-list";
import { apiArticleToStory, type Story } from "@/lib/content";
import { type ApiArticle, type ApiPage, browserApi } from "@/lib/api";

export default function SearchPage() {
  const [query, setQuery] = useState(""),
    [page, setPage] = useState(1);
  const [stories, setStories] = useState<Story[]>([]),
    [total, setTotal] = useState(0),
    [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("q") || "");
  }, []);
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setStories([]);
      setTotal(0);
      setError("");
      setLoading(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = setTimeout(() => {
      browserApi<ApiPage<ApiArticle>>(
        `/articles/public/page?q=${encodeURIComponent(q)}&page=${page}`,
        { signal: controller.signal },
      )
        .then((result) => {
          if (active) {
            setStories(result.data.map(apiArticleToStory));
            setTotal(result.meta.total);
            setPages(result.meta.totalPages);
          }
        })
        .catch((reason) => {
          if (active) {
            setStories([]);
            setError(
              reason instanceof Error ? reason.message : "खोज सेवा उपलब्ध छैन",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page]);
  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
    window.history.replaceState(
      null,
      "",
      `/search?q=${encodeURIComponent(value)}`,
    );
  };
  return (
    <>
      <Header />
      <main id="main-content" className="container inner-page">
        <header className="archive-header">
          <span>खोज</span>
          <h1>समाचार खोज्नुहोस्</h1>
          <p>शीर्षक, विषय वा समाचारको शब्द लेखेर खोज्नुहोस्।</p>
        </header>
        <div className="search-box">
          <input
            autoFocus
            aria-label="समाचार खोज्नुहोस्"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            placeholder="अर्थतन्त्र, खेलकुद, प्रविधि..."
          />
        </div>
        {loading ? (
          <p role="status">खोजिँदैछ...</p>
        ) : error ? (
          <div className="empty-state" role="alert">
            <h2>खोज उपलब्ध छैन</h2>
            <p>{error}</p>
          </div>
        ) : query.trim() ? (
          <>
            <p className="result-count">
              “{query}” का लागि {total} नतिजा
            </p>
            {stories.length ? (
              <StoryList stories={stories} />
            ) : (
              <div className="empty-state">
                <h2>समाचार भेटिएन</h2>
                <p>फरक वा छोटो शब्द प्रयोग गरेर पुनः खोज्नुहोस्।</p>
              </div>
            )}
            {pages > 1 && (
              <nav className="pagination" aria-label="खोज पृष्ठ">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  अघिल्लो
                </button>
                <span>
                  {page} / {pages}
                </span>
                <button
                  disabled={page >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  अर्को
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="empty-state">
            <h2>खोज्न सुरु गर्नुहोस्</h2>
            <p>तपाईंले खोज्न चाहेको शब्द लेख्नुहोस्।</p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
