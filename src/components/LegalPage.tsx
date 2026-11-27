import type { ReactNode } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface LegalPageProps {
  title: string;
  intro: string;
  updated: string;
  sections: { id: string; heading: string; body: ReactNode }[];
  banner?: ReactNode;
}

export const CONTACT_EMAIL = "diwasicherath@gmail.com";
export const ORG_NAME = "Volunteer Work in Sri Lanka";

export default function LegalPage({ title, intro, updated, sections, banner }: LegalPageProps) {
  return (
    <>
      <Navbar currentPage="contact" />
      <div className="page-header">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <main className="about-container legal">
        <aside className="legal-toc" aria-label="On this page">
          <p className="legal-updated">Last updated: {updated}</p>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.heading}</a>
              </li>
            ))}
          </ol>
        </aside>
        <article className="legal-body">
          {banner}
          {sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.heading}</h2>
              {s.body}
            </section>
          ))}
          <p className="legal-contact">
            Questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use our <Link href="/contact">contact page</Link>.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
