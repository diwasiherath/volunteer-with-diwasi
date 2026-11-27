"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { VolunteerReview } from "@/types";
import { fetchApprovedReviews, sortReviewsNewestFirst, TRACK_NAMES } from "@/lib/reviews";
import ReviewForm from "@/components/ReviewForm";
import Icon, { Stars } from "@/components/Icon";

interface ReviewSectionProps {
  limit?: number;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

export default function ReviewSection({ limit = 3 }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<VolunteerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchApprovedReviews().then((data) => {
      if (cancelled) return;
      setReviews(sortReviewsNewestFirst(data));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const shown = reviews.slice(0, limit);

  return (
    <section className="section-container" id="reviews">
      <h2 className="section-title">What Our Volunteers Say</h2>
      <p className="section-subtitle">Honest stories from people who have lived, worked and laughed with us in Sri Lanka</p>

      {reviews.length > 0 && (
        <div className="rs-summary">
          <span className="rs-summary-score">{average.toFixed(1)}</span>
          <span className="rs-summary-stars" aria-hidden="true">
            <Stars rating={average} size={20} />
          </span>
          <span className="rs-summary-count">
            from {reviews.length} review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      {loading ? (
        <p className="rs-empty">Loading reviews…</p>
      ) : shown.length > 0 ? (
        <div className="rs-grid">
          {shown.map((r) => (
            <article key={r.id} className="rs-card">
              <div className="rs-stars" aria-label={`${r.rating} out of 5 stars`}>
                <Stars rating={r.rating} size={17} />
              </div>
              <p className="rs-text">&ldquo;{r.reviewText}&rdquo;</p>
              {r.photoUrls && r.photoUrls.length > 0 && (
                <div className="review-photos">
                  {r.photoUrls.map((u, i) => (
                    <a key={u} href={u} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${i + 1} from ${r.name}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u} alt={`Photo ${i + 1} shared by ${r.name}`} loading="lazy" />
                    </a>
                  ))}
                </div>
              )}
              <div className="rs-author">
                <div className="rs-avatar">{initials(r.name)}</div>
                <div>
                  <div className="rs-name">{r.name}</div>
                  <div className="rs-meta">
                    {r.country} · {TRACK_NAMES[r.trackId] || r.trackId}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="rs-empty-card">
            <div className="rs-empty-stars" aria-hidden="true"><Stars rating={5} size={26} /></div>
            <p>No reviews yet. Be the first to share your experience!</p>
            <div className="rs-actions">
              <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
                Write a Review
              </button>
            </div>
          </div>
        )
      )}

      <div className="rs-actions" hidden={!loading && shown.length === 0}>
        {!showForm && (
          <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
            Write a Review
          </button>
        )}
        {reviews.length > limit && (
          <Link href="/reviews" className="btn-outline">
            Read All Reviews
          </Link>
        )}
      </div>

      {showForm && (
        <div className="rs-form-card">
          <div className="rs-form-head">
            <h3>Share your experience</h3>
            <button type="button" className="rs-form-close" onClick={() => setShowForm(false)} aria-label="Close review form">
              ×
            </button>
          </div>
          <ReviewForm onDone={() => setShowForm(false)} />
        </div>
      )}
    </section>
  );
}
