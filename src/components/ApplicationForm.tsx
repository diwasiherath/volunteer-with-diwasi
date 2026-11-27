"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

const EMPTY = {
  name: "",
  gender: "",
  address: "",
  nationality: "",
  age: "",
  email: "",
  dob: "",
  shareEmail: "",
  heardFrom: "",
  interest: "",
  goals: "",
  skills: "",
  cultures: "",
  arrival: "",
  departure: "",
  stayNotes: "",
  bringItems: "",
  wantsItemList: "",
  whySriLanka: "",
  website: "", // honeypot
};

type Key = keyof typeof EMPTY;

const REQUIRED: { key: Key; label: string }[] = [
  { key: "name", label: "Full name" },
  { key: "gender", label: "Gender" },
  { key: "address", label: "Address" },
  { key: "nationality", label: "Nationality" },
  { key: "age", label: "Age" },
  { key: "email", label: "Email address" },
  { key: "dob", label: "Date of birth" },
  { key: "shareEmail", label: "Sharing your email" },
  { key: "interest", label: "Your particular interest" },
  { key: "goals", label: "Why you want to come / personal goals" },
  { key: "skills", label: "Skills / experience" },
  { key: "arrival", label: "Arrival date" },
  { key: "departure", label: "Departure date" },
  { key: "whySriLanka", label: "Why Sri Lanka" },
];

const Req = () => <span className="required-dot">*</span>;

export default function ApplicationForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<Set<Key>>(new Set());

  const set = (key: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? ((e.target as HTMLInputElement).checked ? "Yes" : "") : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (invalid.has(key)) {
      const next = new Set(invalid);
      next.delete(key);
      setInvalid(next);
    }
  };

  const cls = (key: Key) => (invalid.has(key) ? "af-invalid" : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const missing = REQUIRED.filter((r) => !form[r.key].trim());
    const bad = new Set<Key>(missing.map((m) => m.key));
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) bad.add("email");
    if (form.arrival && form.departure && form.departure < form.arrival) bad.add("departure");

    if (bad.size) {
      setInvalid(bad);
      setError(
        missing.length
          ? `Please fill in: ${missing.map((m) => m.label).join(", ")}.`
          : bad.has("email")
            ? "Please enter a valid email address."
            : "Departure date must be after your arrival date."
      );
      document.getElementById(`af-${[...bad][0]}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "application", ...form }),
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
        <h3>Application sent!</h3>
        <p>
          Thank you, {form.name.trim().split(" ")[0]}. We&apos;ve received your volunteer application and will reply to{" "}
          {form.email.trim()} with the next steps.
        </p>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <form className="rf-form" onSubmit={handleSubmit} noValidate>
      <p className="hint" style={{ marginBottom: 20 }}>
        <span className="required-dot">*</span> Indicates required question
      </p>

      <h3 className="af-heading">About you</h3>
      <div className="form-grid">
        <div className="form-group full-width">
          <label htmlFor="af-name">Full name<Req /></label>
          <input id="af-name" className={cls("name")} type="text" maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} />
        </div>

        <div className="form-group">
          <label htmlFor="af-gender">Gender<Req /></label>
          <select id="af-gender" className={cls("gender")} value={form.gender} onChange={set("gender")}>
            <option value="">Select…</option>
            <option>Female</option>
            <option>Male</option>
            <option>Non-binary</option>
            <option>Prefer not to say</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="af-nationality">Nationality<Req /></label>
          <input id="af-nationality" className={cls("nationality")} type="text" maxLength={80} value={form.nationality} onChange={set("nationality")} />
        </div>

        <div className="form-group">
          <label htmlFor="af-age">Age<Req /></label>
          <input id="af-age" className={cls("age")} type="number" min={16} max={99} inputMode="numeric" value={form.age} onChange={set("age")} />
        </div>

        <div className="form-group">
          <label htmlFor="af-dob">Date of birth<Req /></label>
          <input id="af-dob" className={cls("dob")} type="date" max={today} value={form.dob} onChange={set("dob")} />
        </div>

        <div className="form-group full-width">
          <label htmlFor="af-email">Email address<Req /></label>
          <input id="af-email" className={cls("email")} type="email" maxLength={120} autoComplete="email" value={form.email} onChange={set("email")} />
        </div>

        <div className="form-group full-width">
          <label htmlFor="af-address">Address<Req /></label>
          <textarea id="af-address" className={cls("address")} rows={2} maxLength={400} autoComplete="street-address" value={form.address} onChange={set("address")} />
        </div>

        <fieldset className={`form-group full-width af-fieldset ${cls("shareEmail") ?? ""}`}>
          <legend id="af-shareEmail" tabIndex={-1}>
            Would you be happy for your email to be given to other potential volunteers after your assignment?<Req />
          </legend>
          <div className="af-radios">
            {["Yes", "No"].map((v) => (
              <label key={v} className="af-radio">
                <input type="radio" name="shareEmail" value={v} checked={form.shareEmail === v} onChange={set("shareEmail")} />
                {v}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-group full-width">
          <label htmlFor="af-heardFrom">How did you hear about our project?</label>
          <input id="af-heardFrom" type="text" maxLength={300} value={form.heardFrom} onChange={set("heardFrom")} />
        </div>
      </div>

      <h3 className="af-heading">Your interest</h3>
      <div className="form-group">
        <label htmlFor="af-interest">Please describe your particular interest.<Req /></label>
        <textarea id="af-interest" className={cls("interest")} rows={4} maxLength={3000} value={form.interest} onChange={set("interest")} />
      </div>

      <div className="form-group">
        <label htmlFor="af-goals">Why do you want to come to the project? What are your personal goals in volunteering with us?<Req /></label>
        <textarea id="af-goals" className={cls("goals")} rows={4} maxLength={3000} value={form.goals} onChange={set("goals")} />
      </div>

      <div className="form-group">
        <label htmlFor="af-skills">Skills / experience relevant to the project<Req /></label>
        <textarea id="af-skills" className={cls("skills")} rows={4} maxLength={3000} value={form.skills} onChange={set("skills")} />
      </div>

      <div className="form-group">
        <label htmlFor="af-cultures">What experiences have you had with other cultures?</label>
        <textarea id="af-cultures" rows={3} maxLength={3000} value={form.cultures} onChange={set("cultures")} />
      </div>

      <h3 className="af-heading">Your stay</h3>
      <p className="hint">Length of stay — please give the dates you wish to volunteer.</p>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="af-arrival">Arrival date<Req /></label>
          <input id="af-arrival" className={cls("arrival")} type="date" min={today} value={form.arrival} onChange={set("arrival")} />
        </div>
        <div className="form-group">
          <label htmlFor="af-departure">Departure date<Req /></label>
          <input id="af-departure" className={cls("departure")} type="date" min={form.arrival || today} value={form.departure} onChange={set("departure")} />
        </div>
        <div className="form-group full-width">
          <label htmlFor="af-stayNotes">Anything else about your dates? (flexible, approximate…)</label>
          <input id="af-stayNotes" type="text" maxLength={500} value={form.stayNotes} onChange={set("stayNotes")} />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="af-bringItems">
          We encourage volunteers to try to bring items for the projects, such as books, games and stationery. Is this something you can do?
        </label>
        <p className="hint">This is not a condition for acceptance.</p>
        <textarea id="af-bringItems" rows={3} maxLength={1000} value={form.bringItems} onChange={set("bringItems")} />
        <label className="af-radio" style={{ marginTop: 10 }}>
          <input type="checkbox" checked={form.wantsItemList === "Yes"} onChange={set("wantsItemList")} />
          Please send me a list of small, appropriate items to bring
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="af-whySriLanka">Please tell us why you wish to come to Sri Lanka and what drew you to our project<Req /></label>
        <textarea id="af-whySriLanka" className={cls("whySriLanka")} rows={4} maxLength={3000} value={form.whySriLanka} onChange={set("whySriLanka")} />
      </div>

      {/* Honeypot — hidden from people, visible to naive bots */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="af-website">Website</label>
        <input id="af-website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>

      {error && (
        <p className="rf-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary rf-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Submit Application"}
      </button>
    </form>
  );
}
