import {
  adminAuthorized,
  storageConfigured,
  listSubmissions,
  approve,
  remove,
  type CommunityPost,
  type CommunityReview,
  type Kind,
  type Status,
} from "@/lib/community";

function guard(request: Request): Response | null {
  if (!process.env.ADMIN_PASSWORD) return Response.json({ error: "ADMIN_PASSWORD is not set on the server." }, { status: 503 });
  if (!adminAuthorized(request)) return Response.json({ error: "Wrong password." }, { status: 401 });
  if (!storageConfigured()) return Response.json({ error: "Blob storage is not connected yet." }, { status: 503 });
  return null;
}

// Pending + approved submissions for moderation
export async function GET(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  const [pendingPosts, pendingReviews, approvedPosts, approvedReviews] = await Promise.all([
    listSubmissions<CommunityPost>("posts", "pending"),
    listSubmissions<CommunityReview>("reviews", "pending"),
    listSubmissions<CommunityPost>("posts", "approved"),
    listSubmissions<CommunityReview>("reviews", "approved"),
  ]);
  return Response.json({ pendingPosts, pendingReviews, approvedPosts, approvedReviews });
}

// { action: "approve" | "delete", kind: "posts" | "reviews", id, status? }
export async function POST(request: Request) {
  const denied = guard(request);
  if (denied) return denied;

  let body: { action?: string; kind?: string; id?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const kind = body.kind as Kind;
  const id = String(body.id ?? "");
  if (!["posts", "reviews"].includes(kind) || !/^[0-9a-z-]{6,40}$/.test(id)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    if (body.action === "approve") {
      await approve(kind, id);
    } else if (body.action === "delete") {
      const status: Status = body.status === "approved" ? "approved" : "pending";
      await remove(kind, status, id);
    } else {
      return Response.json({ error: "Unknown action." }, { status: 400 });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Moderation action failed:", err);
    return Response.json({ error: "Action failed. Please try again." }, { status: 502 });
  }
}
