import type { Metadata } from "next";
import "./globals.css";
import "@/components/reader-feedback.css";
import { EntryAd } from "@/components/entry-ad";

export const metadata: Metadata = {
  title: "सूत्रधार न्यूज | सत्यसँग जोडिएको खबर",
  description: "नेपाल र विश्वका ताजा, विश्वसनीय र निष्पक्ष समाचार",
  icons: {
    icon: [{ url: "/logo.png", type: "image/png" }],
    shortcut: ["/logo.png"],
    apple: [{ url: "/logo.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ne" data-scroll-behavior="smooth">
      <body>{children}<EntryAd /></body>
    </html>
  );
}
