import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog";
import { listSubmissions, storageConfigured, type CommunityPost } from "@/lib/community";

// Regenerate at most once an hour so newly approved community stories appear
export const revalidate = 3600;

const baseUrl = "https://volunteerworkinsrilanka.com";
const SITE_UPDATED = new Date("2026-11-27"); // stable date for static pages

// Keep in sync with the footer site map (src/components/Footer.tsx)
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1.0 },
  { path: "/projects", priority: 0.9 },
  { path: "/apply", priority: 0.9 },
  { path: "/how-it-works", priority: 0.8 },
  { path: "/pricing", priority: 0.8 },
  { path: "/volunteer-villa", priority: 0.8 },
  { path: "/host-family", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/places", priority: 0.7 },
  { path: "/gallery", priority: 0.6 },
  { path: "/reviews", priority: 0.7 },
  { path: "/blog", priority: 0.7 },
  { path: "/blog/write", priority: 0.4 },
  { path: "/contact", priority: 0.7 },
  { path: "/privacy-policy", priority: 0.3 },
  { path: "/cookie-policy", priority: 0.3 },
  // /refund-policy is added once the draft is finalised
];

async function communityStories(): Promise<MetadataRoute.Sitemap> {
  if (!storageConfigured()) return [];
  try {
    const posts = await listSubmissions<CommunityPost>("posts", "approved");
    return posts.map((p) => ({
      url: `${baseUrl}/stories/${p.id}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = STATIC_ROUTES.map(({ path, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: SITE_UPDATED,
    changeFrequency: "weekly" as const,
    priority,
  }));

  const blog = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishDate),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...pages, ...blog, ...(await communityStories())];
}
