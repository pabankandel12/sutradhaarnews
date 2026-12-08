"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faArrowRightFromBracket,
  faImage,
  faMagnifyingGlass,
  faNewspaper,
} from "@fortawesome/free-solid-svg-icons";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ApiHttpError, browserApi } from "@/lib/api";
import styles from "./profile.module.css";

type Profile = { name?: string; email: string };
const tokenKey = "sutradhaar_reader_token";
const shortcuts = [
  {
    href: "/",
    title: "मुख्य समाचार",
    description: "आजका प्रमुख खबर र सम्पादकीय छनोट",
    icon: faNewspaper,
  },
  {
    href: "/search",
    title: "समाचार खोज्नुहोस्",
    description: "आफूलाई रुचि लागेको विषय खोज्नुहोस्",
    icon: faMagnifyingGlass,
  },
  {
    href: "/gallery",
    title: "फोटो ग्यालरी",
    description: "तस्बिरमा समाचार र फोटो कथा",
    icon: faImage,
  },
] as const;

function initials(name: string) {
  const segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(
      (word) =>
        segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? "",
    )
    .join("")
    .toLocaleUpperCase("ne");
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const token = localStorage.getItem(tokenKey);
    if (!token) {
      router.replace("/login");
      return;
    }
    let active = true;
    const current = () => active && localStorage.getItem(tokenKey) === token;
    void browserApi<Profile>("/auth/me", {
      signal: AbortSignal.timeout(20_000),
    })
      .then((user) => {
        if (current()) setProfile(user);
      })
      .catch((error) => {
        if (!current()) return;
        if (
          error instanceof ApiHttpError &&
          [401, 403].includes(error.status)
        ) {
          localStorage.removeItem(tokenKey);
          router.replace("/login");
        } else setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt, router]);

  const name = profile
    ? profile.name?.trim() || profile.email.split("@")[0]
    : "";

  return (
    <>
      <Header />
      <main id="main-content" className={styles.surface}>
        <div className={`container ${styles.frame}`}>
          <nav aria-label="पृष्ठको स्थान" className={styles.breadcrumb}>
            <Link href="/">गृहपृष्ठ</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">मेरो खाता</span>
          </nav>
          <header className={styles.masthead}>
            <div className={styles.identity}>
              <div className={styles.monogram} aria-hidden="true">
                {name ? initials(name) : "सू"}
              </div>
              <div className={styles.identityCopy}>
                <p className={styles.kicker}>
                  सूत्रधार न्यूज <span aria-hidden="true">/</span> पाठक खाता
                </p>
                <h1>{failed ? "खाता लोड हुन सकेन" : name || "मेरो खाता"}</h1>
                <p className={styles.subtitle}>
                  {profile
                    ? "तपाईंको खाता विवरण र मनपर्ने खबरतर्फ जाने बाटो।"
                    : "सूत्रधार न्यूजमा तपाईंको पाठक खाता।"}
                </p>
              </div>
            </div>
          </header>
          {failed ? (
            <section className={styles.notice} aria-label="खाता जडान">
              <p role="alert">
                खाता विवरण अहिले उपलब्ध छैन। तपाईंको सत्र सुरक्षित छ।
              </p>
              <button
                className={styles.retry}
                type="button"
                onClick={() => {
                  setFailed(false);
                  setAttempt((n) => n + 1);
                }}
              >
                पुनः प्रयास गर्नुहोस्
              </button>
            </section>
          ) : profile ? (
            <div className={styles.dashboard}>
              <section
                className={styles.card}
                aria-labelledby="profile-details"
              >
                <p className={styles.eyebrow}>मेरो खाता</p>
                <h2 id="profile-details">खाता विवरण</h2>
                <dl className={styles.details}>
                  <div>
                    <dt>नाम</dt>
                    <dd>{name}</dd>
                  </div>
                  <div>
                    <dt>इमेल ठेगाना</dt>
                    <dd dir="ltr">{profile.email}</dd>
                  </div>
                </dl>
                <button
                  className={styles.signOut}
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(tokenKey);
                    router.push("/");
                  }}
                >
                  <FontAwesomeIcon
                    icon={faArrowRightFromBracket}
                    aria-hidden="true"
                  />{" "}
                  लगआउट
                </button>
              </section>
              <section
                className={styles.card}
                aria-labelledby="profile-reading"
              >
                <p className={styles.eyebrow}>पठन कक्ष</p>
                <h2 id="profile-reading">अब के पढ्ने?</h2>
                <ul className={styles.shortcuts}>
                  {shortcuts.map(({ href, title, description, icon }) => (
                    <li key={href}>
                      <Link href={href}>
                        <span className={styles.shortcutIcon}>
                          <FontAwesomeIcon icon={icon} aria-hidden="true" />
                        </span>
                        <span className={styles.shortcutCopy}>
                          <strong>{title}</strong>
                          <span>{description}</span>
                        </span>
                        <FontAwesomeIcon
                          className={styles.arrow}
                          icon={faArrowRight}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          ) : (
            <p className={styles.notice} role="status">
              खाता लोड हुँदैछ…
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
