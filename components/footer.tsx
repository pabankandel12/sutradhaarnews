"use client";

import Link from "next/link";
import { Logo } from "./logo";
import { useNavigationCategories } from "@/lib/category-navigation";
import { privacyUrl, termsUrl } from "@/lib/policy-links";
export function Footer() {
  const categories = useNavigationCategories();
  return (
    <footer className="footer">
      <div className="container footer-statement">
        <span className="eyebrow">सूत्रधार न्यूज</span>
        <p>
          समाचारभन्दा पर,
          <br />
          <strong>सत्यको नजिक।</strong>
        </p>
        <Link href="/search">समाचार खोज्नुहोस्</Link>
      </div>
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>
            सत्य, सन्तुलित र विश्वसनीय पत्रकारितामार्फत समाजलाई सुसूचित बनाउने हाम्रो
            प्रतिबद्धता।
          </p>
        </div>
        <div>
          <h3>समाचार</h3>
          {categories.slice(0, 6).map(({ id, name, slug }) => (
            <Link key={id} href={"/category/" + encodeURIComponent(slug)}>{name}</Link>
          ))}
        </div>
        <div>
          <h3>हेर्नुहोस्</h3>
          <Link href="/gallery">फोटो ग्यालरी</Link>
          <Link href="/search">खोज</Link>
          <Link href="/register">पाठक खाता</Link>
          {termsUrl && <a href={termsUrl}>प्रयोगका सर्त</a>}
          {privacyUrl && <a href={privacyUrl}>गोपनीयता नीति</a>}
        </div>
        <div>
          <h3>सम्पर्क</h3>
          <p>
            काठमाडौं, नेपाल
            <br />
            news@sutradhaar.com
          </p>
        </div>
      </div>
      <div className="copyright">© सूत्रधार न्यूज। सर्वाधिकार सुरक्षित।</div>
    </footer>
  );
}
