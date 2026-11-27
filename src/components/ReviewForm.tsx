"use client";

import { useState } from "react";
import { REVIEW_TRACK_OPTIONS, submitReview } from "@/lib/reviews";
import Icon from "@/components/Icon";
import PhotoPicker from "@/components/PhotoPicker";

interface ReviewFormProps {
  onDone?: () => void;
}

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function ReviewForm({ onDone }: ReviewFormProps) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [trackLabel, setTrackLabel] = useState(REVIEW_TRACK_OPTIONS[0].label);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [story, setStory] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [website, setWebsite] = useState(""); // honeypot: real visitors never fill this
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Please choose a star rating.");
      return;
    }
    if (story.trim().length < 10) {
      setError("Please write at least a sentence about your experience.");
      return;
    }

    // Bots that fill the hidden field get a fake success and nothing is sent
    if (website) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      // Reviews (with optional photos) go to the site's own storage for approval
      const fd = new FormData();
      fd.set("name", name);
      fd.set("country", country);
      fd.set("track", trackLabel);
      fd.set("rating", String(rating));
      fd.set("story", story);
      photos.forEach((f) => fd.append("photos", f));
      const res = await fetch("/api/community/reviews", { method: "POST", body: fd });
      if (res.status === 503 && photos.length === 0) {
        // Photo storage not connected yet: fall back to the Google Form (text only)
        await submitReview({ name, country, trackLabel, rating, story });
      } else if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error && json.error !== "not-configured" ? json.error : "Photo uploads are not available yet. Remove the photos and try again.");
      }
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message ? err.message : "Could not send your review. Please check your connection and try again.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rf-success" role="status">
        <div className="rf-success-icon"><Icon name="check" size={28} strokeWidth={2.5} /></div>
        <h3>Thank you, {name.trim().split(" ")[0] || "friend"}!</h3>
        <p>Your review has been received. It will appear on the site once it has been checked by our team.</p>
        {onDone && (
          <button type="button" className="btn-outline" onClick={onDone}>
            Close
          </button>
        )}
      </div>
    );
  }

  const shownRating = hoverRating || rating;

  return (
    <form className="rf-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="rf-name">
            Your name<span className="required-dot">*</span>
          </label>
          <input
            id="rf-name"
            type="text"
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="rf-country">
            Country<span className="required-dot">*</span>
          </label>
          <input
            id="rf-country"
            type="text"
            required
            maxLength={60}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            autoComplete="country-name"
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="rf-track">Project you joined</label>
          <select id="rf-track" value={trackLabel} onChange={(e) => setTrackLabel(e.target.value)}>
            {REVIEW_TRACK_OPTIONS.map((o) => (
              <option key={o.label} value={o.label}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full-width">
          <label id="rf-rating-label">
            Your rating<span className="required-dot">*</span>
          </label>
          <div className="rf-stars" role="radiogroup" aria-labelledby="rf-rating-label" onMouseLeave={() => setHoverRating(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className={`rf-star ${n <= shownRating ? "on" : ""}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHoverRating(n)}
              >
                <Icon name="star" size={30} filled strokeWidth={1.5} />
              </button>
            ))}
            <span className="rf-rating-text">{RATING_LABELS[shownRating]}</span>
          </div>
        </div>

        <div className="form-group full-width">
          <label htmlFor="rf-story">
            Your experience<span className="required-dot">*</span>
          </label>
          <textarea
            id="rf-story"
            required
            rows={5}
            maxLength={1500}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="What did you do, who did you meet, what will you remember?"
          />
          <span className="hint" style={{ marginTop: "6px", marginBottom: 0 }}>{story.length}/1500</span>
        </div>

        <PhotoPicker id="rf-photos" label="Add photos (optional)" max={3} files={photos} onChange={setPhotos} />

        {/* Honeypot — hidden from people, visible to naive bots */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label htmlFor="rf-website">Website</label>
          <input id="rf-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
      </div>

      {error && (
        <p className="rf-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary rf-submit" disabled={status === "sending" || !name.trim() || !country.trim()}>
        {status === "sending" ? "Sending…" : "Submit Review"}
      </button>
    </form>
  );
}
