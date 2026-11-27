import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { ORG_NAME } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Which cookies and browser storage the Volunteer Work in Sri Lanka website uses, and how to control them.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="What cookies and browser storage this website uses, and how you can control them."
      updated="27 November 2026"
      sections={[
        {
          id: "summary",
          heading: "The short version",
          body: (
            <p>
              {ORG_NAME} does not use advertising or analytics cookies, and does not track you across other websites. The only cookies that may
              be set come from the embedded Google Map on our homepage.
            </p>
          ),
        },
        {
          id: "what-are-cookies",
          heading: "What cookies are",
          body: (
            <p>
              Cookies are small text files a website stores in your browser. Similar technologies such as &ldquo;local storage&rdquo; let a website
              remember information on your device.
            </p>
          ),
        },
        {
          id: "what-we-use",
          heading: "What we use",
          body: (
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Name / type</th>
                    <th>Set by</th>
                    <th>Purpose</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Google Maps cookies</td>
                    <td>Google (third party)</td>
                    <td>Load and operate the interactive map in &ldquo;Our Field Operations&rdquo;. Google may use them as described in its own privacy policy.</td>
                    <td>Set by Google</td>
                  </tr>
                  <tr>
                    <td>Review cache (local storage)</td>
                    <td>This website</td>
                    <td>Remembers volunteer reviews in your browser so the reviews section loads quickly.</td>
                    <td>Until you clear your browser data</td>
                  </tr>
                  <tr>
                    <td>Admin sign-in (session storage)</td>
                    <td>This website</td>
                    <td>Keeps our team signed in to the moderation page. Only used by site administrators.</td>
                    <td>Until the browser tab is closed</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: "not-used",
          heading: "What we don't use",
          body: (
            <ul>
              <li>No Google Analytics or other visitor analytics.</li>
              <li>No advertising, retargeting or social-media tracking pixels.</li>
              <li>Our fonts are served from our own website, so loading a page does not contact Google Fonts.</li>
            </ul>
          ),
        },
        {
          id: "control",
          heading: "How to control cookies",
          body: (
            <p>
              You can block or delete cookies and site data in your browser settings at any time. The website works without them; if you block
              third-party cookies the Google Map may not load, but you can still find our location details on the{" "}
              <Link href="/contact">contact page</Link>.
            </p>
          ),
        },
        {
          id: "more",
          heading: "More information",
          body: (
            <p>
              For how we handle personal information, see our <Link href="/privacy-policy">Privacy Policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
