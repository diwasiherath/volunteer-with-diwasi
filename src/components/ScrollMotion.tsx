"use client";

// Site-wide scroll motion.
//
// SEO-safe by design: nothing is hidden in the server HTML. Content is only
// hidden-then-revealed after this script adds `motion-ready` to <html>, so
// crawlers, no-JS visitors and people who prefer reduced motion always see
// everything immediately. It never changes text, links or headings.

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Elements that animate in as they scroll into view. Siblings get a small
// stagger so card grids "cascade" in.
const TARGETS = [
  ".section-title",
  ".section-subtitle",
  ".feature-card",
  ".project-card",
  ".place-card",
  ".place-item",
  ".gallery-card",
  ".value-card",
  ".blog-card",
  ".contact-card",
  ".manager-card",
  ".review-card",
  ".rs-card",
  ".ap-steps li",
  ".view-all-container",
].join(",");

export default function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("motion-ready");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    const tag = () => {
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.motion) return;
        el.dataset.motion = "1";
        el.classList.add("m-in");
        // stagger among siblings of the same kind (max ~0.4s)
        const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("m-in") || c.matches(TARGETS)) : [];
        const i = Math.max(0, siblings.indexOf(el));
        el.style.setProperty("--m-delay", `${Math.min(i, 5) * 70}ms`);
      });
      document.querySelectorAll<HTMLElement>(".m-in:not(.is-visible), .reveal:not(.is-visible)").forEach((el) => io.observe(el));
    };

    tag();
    root.classList.add("motion-ready");

    // Content that renders later (e.g. reviews loaded from the sheet)
    let t: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(tag, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
    };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" />;
}
