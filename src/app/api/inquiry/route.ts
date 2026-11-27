// Website forms → email, sent with the Gmail API.
// Handles two form types: "inquiry" (contact page) and "application" (apply page).
//
// Required environment variables (set in Vercel → Project → Settings → Environment Variables,
// and in .env.local for local testing):
//   GMAIL_CLIENT_ID       OAuth client ID from Google Cloud Console
//   GMAIL_CLIENT_SECRET   OAuth client secret
//   GMAIL_REFRESH_TOKEN   Refresh token for the Gmail account that sends the mail
//   GMAIL_SENDER          That Gmail address, e.g. diwasi@gmail.com
// Optional:
//   INQUIRY_TO_EMAIL      Where messages are delivered (defaults to GMAIL_SENDER)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = { key: string; label: string; max: number; required?: boolean; long?: boolean };

const FORMS: Record<string, { title: string; fields: Field[]; subject: (v: Record<string, string>) => string }> = {
  inquiry: {
    title: "New website inquiry",
    subject: (v) => `New inquiry: ${v.subject || "Website contact form"} — ${v.name}`,
    fields: [
      { key: "name", label: "Name", max: 80, required: true },
      { key: "email", label: "Email", max: 120, required: true },
      { key: "phone", label: "Phone / WhatsApp", max: 40 },
      { key: "subject", label: "Subject", max: 120 },
      { key: "message", label: "Message", max: 4000, required: true, long: true },
    ],
  },
  application: {
    title: "New volunteer application",
    subject: (v) => `Volunteer application — ${v.name} (${v.nationality})`,
    fields: [
      { key: "name", label: "Full name", max: 100, required: true },
      { key: "gender", label: "Gender", max: 40, required: true },
      { key: "address", label: "Address", max: 400, required: true, long: true },
      { key: "nationality", label: "Nationality", max: 80, required: true },
      { key: "age", label: "Age", max: 3, required: true },
      { key: "email", label: "Email address", max: 120, required: true },
      { key: "dob", label: "Date of birth", max: 20, required: true },
      { key: "shareEmail", label: "Happy for email to be given to other volunteers after assignment", max: 5, required: true },
      { key: "heardFrom", label: "How did you hear about our project?", max: 300 },
      { key: "interest", label: "Particular interest", max: 3000, required: true, long: true },
      { key: "goals", label: "Why do you want to come? Personal goals", max: 3000, required: true, long: true },
      { key: "skills", label: "Skills / experience relevant to the project", max: 3000, required: true, long: true },
      { key: "cultures", label: "Experiences with other cultures", max: 3000, long: true },
      { key: "arrival", label: "Arrival date", max: 20, required: true },
      { key: "departure", label: "Departure date", max: 20, required: true },
      { key: "stayNotes", label: "Length of stay notes", max: 500, long: true },
      { key: "bringItems", label: "Can bring items for the projects (books, games, stationery)?", max: 1000, long: true },
      { key: "wantsItemList", label: "Would like a list of items to bring", max: 5 },
      { key: "whySriLanka", label: "Why Sri Lanka & what drew you to the project", max: 3000, required: true, long: true },
    ],
  },
};

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Strip CR/LF so visitor input can never inject extra email headers
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ");
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// RFC 2047 encoding so non-ASCII names/subjects display correctly
function encodeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function buildMime(opts: {
  from: string;
  to: string;
  replyName: string;
  replyEmail: string;
  subject: string;
  title: string;
  rows: { label: string; value: string; long?: boolean }[];
}): string {
  const text = opts.rows.map((r) => (r.long ? `${r.label}:\n${r.value || "—"}\n` : `${r.label}: ${r.value || "—"}`)).join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#2C3E50;max-width:700px">
<h2 style="color:#008080;margin:0 0 12px">${escapeHtml(opts.title)}</h2>
<table cellpadding="8" style="border-collapse:collapse;width:100%">
${opts.rows
  .map(
    (r) =>
      `<tr style="border-bottom:1px solid #e8eaed"><td style="font-weight:bold;vertical-align:top;width:38%">${escapeHtml(r.label)}</td><td style="white-space:pre-wrap">${escapeHtml(r.value || "—")}</td></tr>`
  )
  .join("\n")}
</table>
<p style="color:#5f6368;font-size:12px;margin-top:16px">Reply to this email to answer ${escapeHtml(opts.replyName)} directly.</p>
</div>`;

  const boundary = `b_${crypto.randomUUID()}`;
  const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");

  return [
    `From: ${encodeHeader("Volunteer with Diwasi website")} <${opts.from}>`,
    `To: ${opts.to}`,
    `Reply-To: ${encodeHeader(headerSafe(opts.replyName))} <${headerSafe(opts.replyEmail)}>`,
    `Subject: ${encodeHeader(headerSafe(opts.subject))}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(text),
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(html),
    `--${boundary}--`,
  ].join("\r\n");
}

async function getAccessToken(): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID!,
      client_secret: process.env.GMAIL_CLIENT_SECRET!,
      refresh_token: process.env.GMAIL_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.access_token) {
    throw new Error(`Google token error: ${json.error ?? res.status} ${json.error_description ?? ""}`);
  }
  return json.access_token as string;
}

export async function POST(request: Request) {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_SENDER, INQUIRY_TO_EMAIL } = process.env;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN || !GMAIL_SENDER) {
    console.error("Website forms: Gmail environment variables are not set");
    return Response.json({ error: "This form is not configured yet. Please email us directly." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const form = FORMS[typeof body.type === "string" ? body.type : "inquiry"];
  if (!form) return Response.json({ error: "Invalid request." }, { status: 400 });

  // Honeypot filled → pretend success, send nothing
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const values: Record<string, string> = {};
  for (const f of form.fields) values[f.key] = clean(body[f.key], f.max);

  const missing = form.fields.filter((f) => f.required && !values[f.key]);
  if (missing.length) {
    return Response.json({ error: `Please fill in: ${missing.map((f) => f.label).join(", ")}.` }, { status: 400 });
  }
  if (!EMAIL_RE.test(values.email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    const accessToken = await getAccessToken();
    const mime = buildMime({
      from: GMAIL_SENDER,
      to: INQUIRY_TO_EMAIL || GMAIL_SENDER,
      replyName: values.name,
      replyEmail: values.email,
      subject: form.subject(values),
      title: form.title,
      rows: form.fields.map((f) => ({ label: f.label, value: values[f.key], long: f.long })),
    });

    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw: Buffer.from(mime, "utf8").toString("base64url") }),
    });
    if (!res.ok) {
      throw new Error(`Gmail send error ${res.status}: ${await res.text()}`);
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Website form send failed:", err);
    return Response.json({ error: "Sorry, your form could not be sent. Please try again or email us directly." }, { status: 502 });
  }
}
