import type { Metadata } from "next";
import LegalPage, { CONTACT_EMAIL } from "@/components/LegalPage";

// DRAFT: hidden from search engines, the sitemap and the footer until the
// owner confirms the refund terms. To publish: fill in every "[…]" below,
// remove `robots` from the metadata and the draft banner, then add the page
// to the footer (src/components/Footer.tsx) and sitemap (src/app/sitemap.ts).
export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "Cancellation and refund terms for Volunteer Work in Sri Lanka programs.",
  alternates: { canonical: "/refund-policy" },
  robots: { index: false, follow: false },
};

const Fill = ({ children }: { children: string }) => <mark className="legal-fill">[{children}]</mark>;

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      intro="Our terms if you need to cancel or change your volunteer program."
      updated="Draft — not yet published"
      banner={
        <div className="legal-draft" role="note">
          <strong>Draft.</strong> This policy is not final. Items in highlighted brackets still need to be confirmed by our team.
        </div>
      }
      sections={[
        {
          id: "fees",
          heading: "Program fees",
          body: (
            <p>
              The program contribution is shown on our pricing page (currently $220 per week, covering accommodation, meals, placement and local
              support). Payment is due <Fill>when / how payment is due</Fill>.
            </p>
          ),
        },
        {
          id: "cancel-by-you",
          heading: "If you cancel",
          body: (
            <>
              <p>Please tell us in writing by email as soon as you know. Refunds depend on how much notice you give:</p>
              <ul>
                <li><Fill>e.g. 30 or more days before your start date</Fill>: <Fill>refund amount</Fill></li>
                <li><Fill>e.g. 14–29 days before</Fill>: <Fill>refund amount</Fill></li>
                <li><Fill>e.g. fewer than 14 days, or after arrival</Fill>: <Fill>refund amount</Fill></li>
              </ul>
              <p>Any non-refundable deposit: <Fill>yes / no, amount</Fill>.</p>
            </>
          ),
        },
        {
          id: "date-changes",
          heading: "Changing your dates",
          body: (
            <p>
              <Fill>Whether dates can be moved, how many times, any fee, and how far in advance</Fill>.
            </p>
          ),
        },
        {
          id: "early-departure",
          heading: "Leaving early",
          body: (
            <p>
              <Fill>Whether unused weeks are refunded if a volunteer leaves early</Fill>.
            </p>
          ),
        },
        {
          id: "cancel-by-us",
          heading: "If we cancel",
          body: (
            <p>
              If we have to cancel your program for reasons within our control, <Fill>e.g. you will receive a full refund or a new date</Fill>. We
              are not responsible for flights, visas or insurance you have booked, so we strongly recommend travel insurance.
            </p>
          ),
        },
        {
          id: "how-refunds",
          heading: "How refunds are paid",
          body: (
            <p>
              Approved refunds are paid <Fill>method, e.g. to the original payment method</Fill> within <Fill>number</Fill> days. Bank or transfer
              fees <Fill>are / are not</Fill> deducted.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "Requesting a refund",
          body: (
            <p>
              Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your full name, program dates and the reason for cancelling.
            </p>
          ),
        },
      ]}
    />
  );
}
