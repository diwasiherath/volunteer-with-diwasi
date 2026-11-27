import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getApproved, storageConfigured, type CommunityPost } from "@/lib/community";

interface StoryPageProps {
  params: Promise<{ id: string }>;
}

async function load(id: string): Promise<CommunityPost | null> {
  if (!storageConfigured()) return null;
  try {
    return await getApproved<CommunityPost>("posts", id);
  } catch {
    return null;
  }
}

const excerpt = (body: string) => {
  const t = body.replace(/\s+/g, " ").trim();
  return t.length > 160 ? `${t.slice(0, 157)}…` : t;
};

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await load(id);
  if (!post) return { title: "Story Not Found", robots: { index: false } };
  return {
    title: post.title,
    description: excerpt(post.body),
    alternates: { canonical: `/stories/${post.id}` },
    openGraph: {
      title: post.title,
      description: excerpt(post.body),
      type: "article",
      images: post.coverUrl ? [{ url: post.coverUrl }] : undefined,
    },
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { id } = await params;
  const post = await load(id);
  if (!post) notFound();

  const paragraphs = post.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const date = new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.createdAt,
    author: { "@type": "Person", name: post.author },
    image: post.coverUrl ?? undefined,
  };

  return (
    <>
      <Navbar currentPage="blog" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="page-header">
        <h1>{post.title}</h1>
        <p>
          By {post.author}, {post.country} · {date} · {post.category}
        </p>
      </div>
      <main className="about-container story-body">
        <Link href="/blog" className="story-back">← Back to the blog</Link>
        {post.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="story-cover" src={post.coverUrl} alt={post.title} />
        )}
        <article>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
        {post.photoUrls.length > 0 && (
          <div className="story-photos">
            {post.photoUrls.map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt={`${post.title} — photo ${i + 1}`} loading="lazy" />
            ))}
          </div>
        )}
        <div className="story-cta">
          <p>Have your own story from Sri Lanka?</p>
          <Link href="/blog/write" className="btn-primary">Write Your Story</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
