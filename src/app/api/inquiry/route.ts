// Inquiry form → email, sent with the Gmail API.
//
// Required environment variables (set in Vercel → Project → Settings → Environment Variables,
// and in .env.local for local testing):
//   GMAIL_CLIENT_ID       OAuth client ID from Google Cloud Console
//   GMAIL_CLIENT_SECRET   OAuth client secret
//   GMAIL_REFRESH_TOKEN   Refresh token for the Gmail account that sends the mail
//   GMAIL_SENDER          That Gmail address, e.g. diwasi@gmail.com
// Optional:
//   INQUIRY_TO_EMAIL      Where inquiries are delivered (defaults to GMAIL_SENDER)

const MAX = { name: 80, email: 120, phone: 40, subject: 120, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Inquiry = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website?: string; // honeypot
};

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Strip CR/LF so visitor input can never inject extra email headers
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// RFC 2047 encoding so non-ASCII names/subjects display correctly
function encodeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function buildMime(from: string, to: string, data: Inquiry): string {
  const subject = `New inquiry: ${data.subject || "Website contact form"} — ${data.name}`;
  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Phone", data.phone || "—"],
    ["Subject", data.subject || "—"],
  ];

  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", data.message].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#2C3E50">
<h2 style="color:#008080;margin:0 0 12px">New website inquiry</h2>
<table cellpadding="6" style="border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${k}</td><td>${escapeHtml(v)}</td></tr>`).join("\n")}
</table>
<p style="white-space:pre-wrap;border-left:3px solid #008080;padding-left:12px;margin-top:16px">${escapeHtml(data.message)}</p>
<p style="color:#5f6368;font-size:12px">Reply to this email to answer ${escapeHtml(data.name)} directly.</p>
</div>`;

  const boundary = `b_${crypto.randomUUID()}`;
  const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");

  return [
    `From: ${encodeHeader("Volunteer with Diwasi website")} <${from}>`,
    `To: ${to}`,
    `Reply-To: ${encodeHeader(headerSafe(data.name))} <${headerSafe(data.email)}>`,
    `Subject: ${encodeHeader(headerSafe(subject))}`,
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
    console.error("Inquiry form: Gmail environment variables are not set");
    return Response.json({ error: "The inquiry form is not configured yet. Please email us directly." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const data: Inquiry = {
    name: clean(body.name, MAX.name),
    email: clean(body.email, MAX.email),
    phone: clean(body.phone, MAX.phone),
    subject: clean(body.subject, MAX.subject),
    message: clean(body.message, MAX.message),
    website: clean(body.website, 200),
  };

  // Honeypot filled → pretend success, send nothing
  if (data.website) return Response.json({ ok: true });

  if (!data.name || !data.message || !EMAIL_RE.test(data.email)) {
    return Response.json({ error: "Please fill in your name, a valid email and a message." }, { status: 400 });
  }

  try {
    const accessToken = await getAccessToken();
    const raw = Buffer.from(buildMime(GMAIL_SENDER, INQUIRY_TO_EMAIL || GMAIL_SENDER, data), "utf8").toString("base64url");

    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw }),
    });
    if (!res.ok) {
      throw new Error(`Gmail send error ${res.status}: ${await res.text()}`);
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Inquiry form send failed:", err);
    return Response.json({ error: "Sorry, your message could not be sent. Please try again or email us directly." }, { status: 502 });
  }
}
