"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";

// Site map shown in the footer — keep in sync with src/app/sitemap.ts
const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Volunteer",
    links: [
      { href: "/projects", label: "Volunteer Projects" },
      { href: "/how-it-works", label: "How It Works" },
      { href: "/pricing", label: "Program Pricing" },
      { href: "/apply", label: "Apply Now" },
    ],
  },
  {
    title: "Stay",
    links: [
      { href: "/volunteer-villa", label: "Volunteer Villa" },
      { href: "/host-family", label: "Host Family" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/places", label: "Places to Visit" },
      { href: "/gallery", label: "Photo Gallery" },
      { href: "/blog", label: "Blog & Stories" },
      { href: "/blog/write", label: "Write Your Story" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "Our Mission & Vision" },
      { href: "/reviews", label: "Volunteer Reviews" },
      { href: "/contact", label: "Contact Us" },
    ],
  },
];

const SOCIAL: { href: string; label: string; path: React.ReactNode }[] = [
  {
    href: "https://www.facebook.com/share/1BupWRJmQs/?mibextid=wwXIfr",
    label: "Facebook",
    path: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    href: "https://www.instagram.com/diwasi.herath?igsh=MTRxc29nb2czcmhqMg%3D%3D&utm_source=qr",
    label: "Instagram",
    path: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    ),
  },
  {
    href: "https://youtube.com/@diwasiherath?si=aLIuuY8phvwxz8Tc",
    label: "YouTube",
    path: (
      <>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
      </>
    ),
  },
  {
    href: "https://www.linkedin.com/in/diwasi-herath-58a78b3b4?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    label: "LinkedIn",
    path: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
];

export default function Footer() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) setScrollProgress((window.scrollY / totalHeight) * 100);
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // 251.2 = circumference of a circle with radius 40
  const strokeDashoffset = 251.2 - (251.2 * scrollProgress) / 100;

  return (
    <>
      <footer className="sf">
        <div className="sf-inner">
          {/* Call-to-action card */}
          <div className="sf-cta">
            <div className="sf-cta-text">
              <h2>Start your volunteer journey in Sri Lanka</h2>
              <p>Live with a local family, support real community projects and discover the island beyond the tourist trail.</p>
            </div>
            <div className="sf-cta-side">
              <span className="sf-cta-label">Ready when you are</span>
              <div className="sf-cta-buttons">
                <Link href="/apply" className="sf-btn sf-btn-lime">
                  Apply Now <Icon name="arrowRight" size={16} />
                </Link>
                <Link href="/contact" className="sf-btn sf-btn-ghost">
                  Ask a Question
                </Link>
              </div>
              <p className="sf-cta-note">
                Or email us at <a href="mailto:diwasicherath@gmail.com">diwasicherath@gmail.com</a>
              </p>
            </div>
          </div>

          {/* Brand + site map */}
          <div className="sf-main">
            <div className="sf-brand">
              <Link href="/" className="sf-logo">
                Volunteer Work in Sri Lanka
                <span>Where stays become stories</span>
              </Link>
              <p>An impactful volunteer initiative focused on community empowerment, ethical development models, and unforgettable cross-cultural storytelling.</p>

              <ul className="sf-contact">
                <li>
                  <Icon name="pin" size={16} />
                  <span>Northwestern Province, Sri Lanka</span>
                </li>
                <li>
                  <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <a href="tel:+94743481678">+94 74 348 1678</a>
                </li>
                <li>
                  <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <a href="mailto:diwasicherath@gmail.com">diwasicherath@gmail.com</a>
                </li>
              </ul>

              <div className="sf-social">
                {SOCIAL.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} title={s.label}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {s.path}
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            <nav className="sf-nav" aria-label="Footer site map">
              {COLUMNS.map((col) => (
                <div key={col.title} className="sf-col">
                  <h3>{col.title}</h3>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="sf-bottom">
            <p>&copy; {new Date().getFullYear()} Volunteer Work in Sri Lanka. Program director: Diwasi Herath.</p>
            <nav className="sf-legal" aria-label="Legal">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/cookie-policy">Cookie Policy</Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Circular scroll-progress back-to-top button */}
      <button className={`scroll-progress-btn ${showBackToTop ? "visible" : ""}`} onClick={scrollToTop} aria-label="Scroll back to top">
        <svg className="progress-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="ring-bg" cx="50" cy="50" r="40" />
          <circle className="ring-fill" cx="50" cy="50" r="40" strokeDasharray="251.2" strokeDashoffset={strokeDashoffset} />
        </svg>
        <span className="arrow-icon" style={{ zIndex: 2, display: "flex", alignItems: "center" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="19" x2="12" y2="5" />
            <polyline points="5,12 12,5 19,12" />
          </svg>
        </span>
      </button>
    </>
  );
}
