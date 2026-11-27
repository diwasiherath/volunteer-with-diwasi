import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WriteStoryForm from "@/components/WriteStoryForm";

export const metadata: Metadata = {
  title: "Write Your Story",
  description: "Volunteered with us in Sri Lanka? Share your experience and photos on our blog.",
  alternates: { canonical: "/blog/write" },
};

export default function WriteStoryPage() {
  return (
    <>
      <Navbar currentPage="blog" />
      <div className="page-header">
        <h1>Write Your Story</h1>
        <p>Volunteered with us in Sri Lanka? Share your experience and photos to inspire future volunteers.</p>
      </div>
      <main className="about-container" style={{ maxWidth: "860px" }}>
        <div className="rs-form-card" style={{ maxWidth: "100%", marginTop: 0 }}>
          <WriteStoryForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
