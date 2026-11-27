import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CONTACT_EMAIL, ORG_NAME } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Volunteer Work in Sri Lanka collects, uses and protects the personal information you share through our website.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="How we collect, use and protect the information you share with us."
      updated="27 November 2026"
      sections={[
        {
          id: "who-we-are",
          heading: "Who we are",
          body: (
            <p>
              {ORG_NAME}{" "}(&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs volunteer programs in the Northwestern Province of Sri Lanka and operates this website. We are
              responsible for the personal information described in this policy. You can reach us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          ),
        },
        {
          id: "what-we-collect",
          heading: "Information we collect",
          body: (
            <>
              <p>We only collect information you choose to give us:</p>
              <ul>
                <li><strong>Contact form:</strong> your name, email address, phone number (optional), subject and message.</li>
                <li><strong>Volunteer application:</strong> your full name, gender, address, nationality, age, date of birth, email address, travel dates and your answers about your interests, skills and motivation.</li>
                <li><strong>Reviews:</strong> your name, country, project, star rating, review text and any photos you upload.</li>
                <li><strong>Stories you write for our blog:</strong> your name, country, story text and photos.</li>
                <li><strong>Next of Kin form:</strong> if you email it to us, the volunteer&apos;s and emergency contacts&apos; names, passport number, phone numbers, email and home addresses.</li>
              </ul>
              <p>We do not use analytics or advertising trackers, and we do not collect payment card details on this website.</p>
            </>
          ),
        },
        {
          id: "how-we-use",
          heading: "How we use your information",
          body: (
            <ul>
              <li>To answer your questions and process your volunteer application.</li>
              <li>To plan your placement, accommodation and arrival in Sri Lanka.</li>
              <li>To contact your next of kin in an emergency or medical situation during your placement.</li>
              <li>To publish reviews and stories on this website — only after you submit them and we approve them.</li>
              <li>If you said &ldquo;yes&rdquo; on the application form, to share your email address with other volunteers after your assignment.</li>
            </ul>
          ),
        },
        {
          id: "public-content",
          heading: "Reviews and stories are public",
          body: (
            <p>
              When we approve a review or story, your name, country, text and photos are shown publicly on this website. Please don&apos;t include
              information you don&apos;t want to be public, and only upload photos you have the right to share. You can ask us to remove your
              review or story at any time.
            </p>
          ),
        },
        {
          id: "services",
          heading: "Services we use",
          body: (
            <>
              <p>We use a small number of trusted services to run the website. They process data on our behalf:</p>
              <ul>
                <li><strong>Vercel</strong> hosts the website and stores uploaded photos, reviews and stories (Vercel Blob).</li>
                <li><strong>Google (Gmail)</strong> delivers contact-form messages and applications to our inbox.</li>
                <li><strong>Google Forms and Google Sheets</strong> store some reviews.</li>
                <li><strong>Google Maps</strong> shows our project locations. See our <Link href="/cookie-policy">Cookie Policy</Link>.</li>
              </ul>
              <p>These providers may store data outside Sri Lanka. We do not sell your personal information or share it for advertising.</p>
            </>
          ),
        },
        {
          id: "retention",
          heading: "How long we keep it",
          body: (
            <p>
              We keep enquiries and applications for as long as needed to arrange and support your placement, and then for a reasonable period for
              our records. Emergency contact details are deleted when they are no longer needed after your placement. Published reviews and stories
              stay online until you ask us to remove them.
            </p>
          ),
        },
        {
          id: "your-rights",
          heading: "Your rights",
          body: (
            <p>
              You can ask us to see, correct or delete the personal information we hold about you, or to remove a review or story. Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will respond as soon as we can.
            </p>
          ),
        },
        {
          id: "security",
          heading: "Security",
          body: (
            <p>
              The website uses an encrypted (HTTPS) connection, and access to submissions is restricted to our team. No method of sending or storing
              information online is completely secure, so please avoid sending highly sensitive information unless we ask for it.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "Changes to this policy",
          body: <p>We may update this policy from time to time. The &ldquo;last updated&rdquo; date at the top shows when it last changed.</p>,
        },
      ]}
    />
  );
}
