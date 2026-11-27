"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

const SUBJECTS = [
  "General question",
  "Volunteer application",
  "Volunteer projects",
  "Pricing & packages",
  "Accommodation / host family",
  "Dates & availability",
  "Other",
];

interface InquiryFormProps {
  defaultSubject?: string;
}

export default function InquiryForm({ defaultSubject = SUBJECTS[0] }: InquiryFormProps) {
  const emptyForm = { name: "", email: "", phone: "", subject: defaultSubject, message: "", website: "" };
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rf-success" role="status">
        <div className="rf-success-icon"><Icon name="check" size={28} strokeWidth={2.5} /></div>
        <h3>Message sent!</h3>
        <p>Thank you, {form.name.trim().split(" ")[0]}. We&apos;ve received your inquiry and will reply to {form.email.trim()} soon.</p>
        <button
          type="button"
          className="btn-outline"
          onClick={() => {
            setForm(emptyForm);
            setStatus("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="rf-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="iq-name">
            Full name<span className="required-dot">*</span>
          </label>
          <input id="iq-name" type="text" maxLength={80} autoComplete="name" value={form.name} onChange={set("name")} required />
        </div>

        <div className="form-group">
          <label htmlFor="iq-email">
            Email<span className="required-dot">*</span>
          </label>
          <input id="iq-email" type="email" maxLength={120} autoComplete="email" value={form.email} onChange={set("email")} required />
        </div>

        <div className="form-group">
          <label htmlFor="iq-phone">Phone / WhatsApp</label>
          <input id="iq-phone" type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={set("phone")} />
        </div>

        <div className="form-group">
          <label htmlFor="iq-subject">Subject</label>
          <select id="iq-subject" value={form.subject} onChange={set("subject")}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="iq-message">
            Message<span className="required-dot">*</span>
          </label>
          <textarea
            id="iq-message"
            rows={6}
            maxLength={4000}
            value={form.message}
            onChange={set("message")}
            placeholder="Tell us about your plans, dates, questions…"
            required
          />
        </div>

        {/* Honeypot — hidden from people, visible to naive bots */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label htmlFor="iq-website">Website</label>
          <input id="iq-website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
        </div>
      </div>

      {error && (
        <p className="rf-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary rf-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send Inquiry"}
      </button>
    </form>
  );
}
