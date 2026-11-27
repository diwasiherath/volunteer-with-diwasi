// One-time helper: get a Gmail API refresh token for the inquiry form.
//
// Usage:
//   GMAIL_CLIENT_ID=xxx GMAIL_CLIENT_SECRET=yyy node scripts/gmail-refresh-token.mjs
//
// The OAuth client must be type "Web application" with this Authorized redirect URI:
//   http://localhost:53682/oauth2callback
// Sign in with the Gmail account that should SEND the inquiry emails.

import http from "node:http";

const clientId = process.env.GMAIL_CLIENT_ID;
const clientSecret = process.env.GMAIL_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET first.");
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://localhost:${PORT}/oauth2callback`;
const authUrl =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/gmail.send",
    access_type: "offline",
    prompt: "consent",
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname !== "/oauth2callback") {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get("code");
  if (!code) {
    res.end(`Authorization failed: ${url.searchParams.get("error")}`);
    server.close();
    return;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const json = await tokenRes.json();

  if (json.refresh_token) {
    res.end("Done! You can close this tab and return to the terminal.");
    console.log("\nGMAIL_REFRESH_TOKEN=" + json.refresh_token + "\n");
  } else {
    res.end("No refresh token returned — see the terminal.");
    console.error("Token response:", json);
  }
  server.close();
});

server.listen(PORT, () => {
  console.log("Open this URL in your browser and sign in with the sending Gmail account:\n");
  console.log(authUrl + "\n");
});
