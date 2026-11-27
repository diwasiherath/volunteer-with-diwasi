import {
  storageConfigured,
  newId,
  cleanText,
  photoFiles,
  uploadPhotos,
  saveSubmission,
  listSubmissions,
  type CommunityReview,
} from "@/lib/community";

// Approved photo reviews (merged with Google Sheet reviews on the client)
export async function GET() {
  if (!storageConfigured()) return Response.json({ reviews: [] });
  try {
    const reviews = await listSubmissions<CommunityReview>("reviews", "approved");
    return Response.json({ reviews });
  } catch (err) {
    console.error("List community reviews failed:", err);
    return Response.json({ reviews: [] });
  }
}

// Submit a review with optional photos (goes to moderation)
export async function POST(request: Request) {
  if (!storageConfigured()) {
    return Response.json({ error: "not-configured" }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }

  if (cleanText(form.get("website"), 200)) return Response.json({ ok: true }); // honeypot

  const name = cleanText(form.get("name"), 60);
  const country = cleanText(form.get("country"), 60);
  const trackLabel = cleanText(form.get("track"), 80);
  const rating = Number(cleanText(form.get("rating"), 1));
  const story = cleanText(form.get("story"), 1500);

  if (!name || !country) return Response.json({ error: "Please add your name and country." }, { status: 400 });
  if (!(rating >= 1 && rating <= 5)) return Response.json({ error: "Please choose a star rating." }, { status: 400 });
  if (story.length < 10) return Response.json({ error: "Please write at least a sentence about your experience." }, { status: 400 });

  const files = photoFiles(form, "photos", 3);
  if ("error" in files) return Response.json({ error: files.error }, { status: 400 });

  const id = newId();
  try {
    const up = await uploadPhotos(files, id);
    if ("error" in up) return Response.json({ error: up.error }, { status: 400 });
    const review: CommunityReview = { id, name, country, trackLabel, rating, story, photoUrls: up.urls, createdAt: new Date().toISOString() };
    await saveSubmission("reviews", review);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Save community review failed:", err);
    return Response.json({ error: "Sorry, your review could not be saved. Please try again." }, { status: 502 });
  }
}
