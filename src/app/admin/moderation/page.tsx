"use client";

import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Stars } from "@/components/Icon";

interface Post {
  id: string;
  title: string;
  author: string;
  country: string;
  category: string;
  body: string;
  coverUrl: string | null;
  photoUrls: string[];
  createdAt: string;
}
interface Review {
  id: string;
  name: string;
  country: string;
  trackLabel: string;
  rating: number;
  story: string;
  photoUrls: string[];
  createdAt: string;
}
interface Data {
  pendingPosts: Post[];
  pendingReviews: Review[];
  approvedPosts: Post[];
  approvedReviews: Review[];
}

const KEY = "diwasi_admin_pw";
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

function Photos({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return (
    <div className="review-photos">
      {urls.map((u, i) => (
        <a key={u} href={u} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt={`Submitted photo ${i + 1}`} />
        </a>
      ))}
    </div>
  );
}

export default function ModerationPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<"pending" | "approved">("pending");

  const load = useCallback(async (pw: string) => {
    const res = await fetch("/api/community/admin", { headers: { "x-admin-password": pw }, cache: "no-store" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAuthed(false);
      setError(json.error || "Could not load submissions.");
      try { sessionStorage.removeItem(KEY); } catch {}
      return;
    }
    setError("");
    setPassword(pw);
    setAuthed(true);
    setData(json as Data);
    try { sessionStorage.setItem(KEY, pw); } catch {}
  }, []);

  useEffect(() => {
    let saved = "";
    try { saved = sessionStorage.getItem(KEY) ?? ""; } catch {}
    if (!saved) return;
    const t = setTimeout(() => load(saved), 0);
    return () => clearTimeout(t);
  }, [load]);

  const act = async (action: "approve" | "delete", kind: "posts" | "reviews", id: string, status: "pending" | "approved") => {
    if (action === "delete" && !confirm("Delete this submission and its photos permanently?")) return;
    setBusy(`${kind}-${id}`);
    const res = await fetch("/api/community/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ action, kind, id, status }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setError(json.error || "Action failed.");
    load(password);
  };

  const posts = tab === "pending" ? data?.pendingPosts ?? [] : data?.approvedPosts ?? [];
  const reviews = tab === "pending" ? data?.pendingReviews ?? [] : data?.approvedReviews ?? [];

  return (
    <>
      <Navbar currentPage="reviews" />
      <div className="page-header">
        <h1>Moderation</h1>
        <p>Approve or delete stories and photo reviews submitted by visitors.</p>
      </div>
      <main className="about-container mod-page">
        {!authed ? (
          <form
            className="rs-form-card mod-login"
            onSubmit={(e) => {
              e.preventDefault();
              load(password);
            }}
          >
            <label htmlFor="mod-pw">Admin password</label>
            <input id="mod-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="rf-error" role="alert" style={{ marginTop: 12 }}>{error}</p>}
            <button type="submit" className="btn-primary rf-submit" style={{ marginTop: 16 }}>Sign in</button>
          </form>
        ) : (
          <>
            <div className="mod-tabs" role="tablist">
              <button role="tab" aria-selected={tab === "pending"} className={tab === "pending" ? "active" : ""} onClick={() => setTab("pending")}>
                Waiting for approval ({(data?.pendingPosts.length ?? 0) + (data?.pendingReviews.length ?? 0)})
              </button>
              <button role="tab" aria-selected={tab === "approved"} className={tab === "approved" ? "active" : ""} onClick={() => setTab("approved")}>
                Published ({(data?.approvedPosts.length ?? 0) + (data?.approvedReviews.length ?? 0)})
              </button>
              <button className="mod-refresh" onClick={() => load(password)}>Refresh</button>
            </div>
            {error && <p className="rf-error" role="alert">{error}</p>}

            <h2 className="mod-h">Stories ({posts.length})</h2>
            {posts.length === 0 && <p className="mod-empty">Nothing here.</p>}
            {posts.map((p) => (
              <article key={p.id} className="mod-card">
                <div className="mod-meta">{p.category} · {p.author}, {p.country} · {when(p.createdAt)}</div>
                <h3>{p.title}</h3>
                <Photos urls={[...(p.coverUrl ? [p.coverUrl] : []), ...p.photoUrls]} />
                <p className="mod-body">{p.body}</p>
                <div className="mod-actions">
                  {tab === "pending" && (
                    <button className="btn-primary" disabled={busy !== null} onClick={() => act("approve", "posts", p.id, "pending")}>Approve &amp; publish</button>
                  )}
                  {tab === "approved" && <a className="btn-outline" href={`/stories/${p.id}`} target="_blank" rel="noopener noreferrer">View live</a>}
                  <button className="mod-delete" disabled={busy !== null} onClick={() => act("delete", "posts", p.id, tab)}>Delete</button>
                </div>
              </article>
            ))}

            <h2 className="mod-h">Reviews ({reviews.length})</h2>
            {reviews.length === 0 && <p className="mod-empty">Nothing here.</p>}
            {reviews.map((r) => (
              <article key={r.id} className="mod-card">
                <div className="mod-meta">{r.trackLabel} · {r.name}, {r.country} · {when(r.createdAt)}</div>
                <Stars rating={r.rating} size={18} />
                <p className="mod-body">{r.story}</p>
                <Photos urls={r.photoUrls} />
                <div className="mod-actions">
                  {tab === "pending" && (
                    <button className="btn-primary" disabled={busy !== null} onClick={() => act("approve", "reviews", r.id, "pending")}>Approve &amp; publish</button>
                  )}
                  <button className="mod-delete" disabled={busy !== null} onClick={() => act("delete", "reviews", r.id, tab)}>Delete</button>
                </div>
              </article>
            ))}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
