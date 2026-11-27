import {
  storageConfigured,
  newId,
  cleanText,
  photoFiles,
  uploadPhotos,
  saveSubmission,
  listSubmissions,
  type CommunityPost,
} from "@/lib/community";

const CATEGORIES = ["Volunteer Stories", "Travel Tips", "Cultural Guide", "Impact Updates"];

// Approved community stories (for the /blog page)
export async function GET() {
  if (!storageConfigured()) return Response.json({ posts: [] });
  try {
    const posts = await listSubmissions<CommunityPost>("posts", "approved");
    return Response.json({ posts });
  } catch (err) {
    console.error("List community posts failed:", err);
    return Response.json({ posts: [] });
  }
}

// Submit a new story (goes to moderation)
export async function POST(request: Request) {
  if (!storageConfigured()) {
    return Response.json({ error: "Story submissions are not available yet. Please try again later." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }

  if (cleanText(form.get("website"), 200)) return Response.json({ ok: true }); // honeypot

  const title = cleanText(form.get("title"), 120);
  const author = cleanText(form.get("author"), 60);
  const country = cleanText(form.get("country"), 60);
  const category = cleanText(form.get("category"), 40);
  const body = cleanText(form.get("body"), 8000);

  if (title.length < 5) return Response.json({ error: "Please add a title (at least 5 characters)." }, { status: 400 });
  if (author.length < 2) return Response.json({ error: "Please add your name." }, { status: 400 });
  if (!country) return Response.json({ error: "Please add your country." }, { status: 400 });
  if (!CATEGORIES.includes(category)) return Response.json({ error: "Please choose a category." }, { status: 400 });
  if (body.length < 200) return Response.json({ error: "Your story should be at least 200 characters long." }, { status: 400 });

  const cover = photoFiles(form, "cover", 1);
  if ("error" in cover) return Response.json({ error: cover.error }, { status: 400 });
  if (cover.length === 0) return Response.json({ error: "Please add a cover photo." }, { status: 400 });
  const extra = photoFiles(form, "photos", 2);
  if ("error" in extra) return Response.json({ error: extra.error }, { status: 400 });

  const id = newId();
  try {
    const up = await uploadPhotos([...cover, ...extra], id);
    if ("error" in up) return Response.json({ error: up.error }, { status: 400 });
    const [coverUrl, ...photoUrls] = up.urls;
    const post: CommunityPost = { id, title, author, country, category, body, coverUrl, photoUrls, createdAt: new Date().toISOString() };
    await saveSubmission("posts", post);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Save community post failed:", err);
    return Response.json({ error: "Sorry, your story could not be saved. Please try again." }, { status: 502 });
  }
}
