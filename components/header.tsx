"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faMagnifyingGlass,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Logo } from "./logo";

const nav = [
  ["गृहपृष्ठ", "/"],
  ["समाचार", "/category/samachar"],
  ["राजनीति", "/category/rajniti"],
  ["अर्थ", "/category/artha"],
  ["समाज", "/category/samaj"],
  ["प्रदेश", "/category/pradesh"],
  ["खेलकुद", "/category/khelkud"],
  ["मनोरञ्जन", "/category/manoranjan"],
  ["प्रविधि", "/category/prabidhi"],
  ["विश्व", "/category/bishwo"],
  ["विचार", "/category/bichar"],
  ["फोटो", "/gallery"],
];
const weekdays: Record<string, string> = {
  Sunday: "आइतबार",
  Monday: "सोमबार",
  Tuesday: "मङ्गलबार",
  Wednesday: "बुधबार",
  Thursday: "बिहीबार",
  Friday: "शुक्रबार",
  Saturday: "शनिबार",
};
const months: Record<string, string> = {
  January: "जनवरी",
  February: "फेब्रुअरी",
  March: "मार्च",
  April: "अप्रिल",
  May: "मे",
  June: "जुन",
  July: "जुलाई",
  August: "अगस्ट",
  September: "सेप्टेम्बर",
  October: "अक्टोबर",
  November: "नोभेम्बर",
  December: "डिसेम्बर",
};
const digits = (value: string) =>
  value.replace(/[0-9]/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false),
    [date, setDate] = useState(""),
    [signedIn, setSignedIn] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).formatToParts(new Date());
    const part = (type: string) =>
      parts.find((item) => item.type === type)?.value || "";
    setDate(
      `${weekdays[part("weekday")]} · ${digits(part("day"))} ${months[part("month")]} ${digits(part("year"))}`,
    );
    setSignedIn(Boolean(localStorage.getItem("sutradhaar_reader_token")));
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        मुख्य सामग्रीमा जानुहोस्
      </a>
      <div className="utility">
        <div className="container utility-inner">
          <span>स्वतन्त्र आवाज। स्पष्ट दृष्टि।</span>
          <div>
            <Link href="/gallery">फोटो कथा</Link>
            <Link href="/search">समाचार खोज</Link>
          </div>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-main">
          <div className="masthead-note">
            <span>{date}</span>
            <p>सत्यसँग जोडिएको खबर</p>
          </div>
          <button
            ref={toggle}
            className="icon-button mobile-only"
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "मेनु बन्द गर्नुहोस्" : "मेनु खोल्नुहोस्"}
            aria-expanded={open}
            aria-controls="primary-navigation"
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
          <Logo />
          <div className="header-actions">
            <Link
              className="icon-button link-button"
              href="/search"
              aria-label="समाचार खोज्नुहोस्"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </Link>
            <Link
              className="login-button"
              href={signedIn ? "/profile" : "/login"}
            >
              <FontAwesomeIcon icon={faUser} />
              <span>{signedIn ? "मेरो खाता" : "लगइन"}</span>
            </Link>
          </div>
        </div>
        <nav
          id="primary-navigation"
          aria-label="मुख्य नेभिगेसन"
          className={open ? "nav open" : "nav"}
        >
          <div className="container nav-inner">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={pathname === href ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
