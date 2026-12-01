"use client";

import { useEffect, useRef, useState } from "react";
import { API_URL } from "@/lib/api";
import styles from "./entry-ad.module.css";

type EntryAd = {
  id: string;
  name: string;
  imageUrl: string;
  targetUrl?: string | null;
};
const sessionKey = "sutradhaar_entry_ad_seen";
let shownInMemory = false;

function safeUrl(value?: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      return url.href;
  } catch {}
}

function wasShown() {
  if (shownInMemory) return true;
  try {
    return sessionStorage.getItem(sessionKey) === "1";
  } catch {
    return false;
  }
}

export function EntryAd() {
  const [ad, setAd] = useState<EntryAd | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (wasShown()) return;
    const controller = new AbortController();
    const deadline = window.setTimeout(() => controller.abort(), 6000);
    void (async () => {
      try {
        const response = await fetch(API_URL + "/ads/popup", {
          signal: controller.signal,
          credentials: "omit",
          cache: "no-store",
        });
        if (!response.ok) return;
        const result: { ad?: EntryAd | null } = await response.json();
        const imageUrl = safeUrl(result.ad?.imageUrl);
        if (!result.ad || !imageUrl || controller.signal.aborted) return;
        const image = new Image();
        image.src = imageUrl;
        await image.decode();
        if (!controller.signal.aborted && !wasShown())
          setAd({
            ...result.ad,
            imageUrl,
            targetUrl: safeUrl(result.ad.targetUrl),
          });
      } catch {
        // An unavailable or broken ad must never block the news.
      } finally {
        window.clearTimeout(deadline);
      }
    })();
    return () => {
      window.clearTimeout(deadline);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!ad || !element || element.open || wasShown()) return;
    element.showModal();
    shownInMemory = true;
    try {
      sessionStorage.setItem(sessionKey, "1");
    } catch {}
  }, [ad]);

  if (!ad) return null;
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="entry-ad-label"
      onClose={() => setAd(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={styles.surface}>
        <header className={styles.bar}>
          <span id="entry-ad-label">विज्ञापन</span>
          <button
            type="button"
            autoFocus
            aria-label="विज्ञापन बन्द गर्नुहोस्"
            onClick={close}
          >
            ×
          </button>
        </header>
        {ad.targetUrl ? (
          <a
            className={styles.creative}
            href={ad.targetUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            <img src={ad.imageUrl} alt={ad.name} />
          </a>
        ) : (
          <div className={styles.creative}>
            <img src={ad.imageUrl} alt={ad.name} />
          </div>
        )}
        <footer className={styles.footer}>
          <button type="button" onClick={close}>
            समाचार पढ्नुहोस् <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    </dialog>
  );
}
