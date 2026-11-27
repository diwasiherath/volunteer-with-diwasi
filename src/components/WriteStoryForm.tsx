"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import PhotoPicker from "@/components/PhotoPicker";

const CATEGORIES = ["Volunteer Stories", "Travel Tips", "Cultural Guide", "Impact Updates"];
const MIN_BODY = 200;

export default function WriteStoryForm() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [body, setBody] = useState("");
  const [cover, setCover] = useState<File[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (title.trim().length < 5) return setError("Please add a title (at least 5 characters).");
    if (author.trim().length < 2) return setError("Please add your name.");
    if (!country.trim()) return setError("Please add your country.");
    if (body.trim().length < MIN_BODY) return setError(`Your story should be at least ${MIN_BODY} characters long.`);
    if (cover.length === 0) return setError("Please add a cover photo.");

    const fd = new FormData();
    fd.set("title", title);
    fd.set("author", author);
    fd.set("country", country);
    fd.set("category", category);
    fd.set("body", body);
    fd.set("website", website);
    cover.forEach((f) => fd.append("cover", f));
    photos.forEach((f) => fd.append("photos", f));

    setStatus("sending");
    try {
      const res = await fetch("/api/community/posts", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setStatus("sent");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rf-success" role="status">
        <div className="rf-success-icon"><Icon name="check" size={28} strokeWidth={2.5} /></div>
        <h3>Thank you for sharing your story!</h3>
        <p>Our team will read it shortly. Once approved it will appear on the blog for everyone to enjoy.</p>
        <Link href="/blog" className="btn-outline">Back to the blog</Link>
      </div>
    );
  }

  return (
    <form className="rf-form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="form-group full-width">
          <label htmlFor="ws-title">Story title<span className="required-dot">*</span></label>
          <input id="ws-title" type="text" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. My first week teaching English in Kurunegala" />
        </div>
        <div className="form-group">
          <label htmlFor="ws-author">Your name<span className="required-dot">*</span></label>
          <input id="ws-author" type="text" maxLength={60} autoComplete="name" value={author} onChange={(e) => setAuthor(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="ws-country">Country<span className="required-dot">*</span></label>
          <input id="ws-country" type="text" maxLength={60} autoComplete="country-name" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>
        <div className="form-group full-width">
          <label htmlFor="ws-category">Category</label>
          <select id="ws-category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <PhotoPicker id="ws-cover" label="Cover photo" required max={1} files={cover} onChange={setCover} hint="JPG, PNG or WebP · max 1 MB · shown at the top of your story" />

        <div className="form-group full-width">
          <label htmlFor="ws-body">Your story<span className="required-dot">*</span></label>
          <textarea
            id="ws-body"
            rows={12}
            maxLength={8000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={"Tell us about your experience.\n\nLeave an empty line between paragraphs."}
          />
          <span className="hint" style={{ marginTop: 6, marginBottom: 0 }}>
            {body.trim().length < MIN_BODY ? `${MIN_BODY - body.trim().length} more characters needed` : `${body.length}/8000`}
          </span>
        </div>

        <PhotoPicker id="ws-photos" label="More photos (optional)" max={2} files={photos} onChange={setPhotos} />

        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label htmlFor="ws-website">Website</label>
          <input id="ws-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
      </div>

      {error && <p className="rf-error" role="alert">{error}</p>}

      <p className="hint" style={{ marginBottom: 16 }}>
        Stories are checked by our team before they are published. By submitting you confirm the photos are yours to share.
      </p>
      <button type="submit" className="btn-primary rf-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Submit Story"}
      </button>
    </form>
  );
}
