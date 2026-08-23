import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

// If the Google Form should still be linked publicly (e.g. late registrations),
// set its URL here. Left blank because no form URL was supplied in the source docs.
const GOOGLE_FORM_URL = "";

export default function HomePage() {
  return (
    <>
      <SiteHeader
        right={
          <Link href="/login" className="btn btn-secondary">
            Participant Login
          </Link>
        }
      />
      <main className="container">
        <div className="masthead">
          <div className="masthead-eyebrow">E-Cell RVCE · National Entrepreneurship Challenge 2026</div>
          <h1 className="masthead-title">Eureka! Pitching</h1>
          <div className="masthead-meta">
            <span>24 AUG 2026</span>
            <span className="sep">·</span>
            <span>RVCE — CS CRB 303</span>
            <span className="sep">·</span>
            <span>03:00 PITCH</span>
            <span className="sep">/</span>
            <span>05:00 JURY Q&amp;A</span>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Link href="/login" className="btn btn-primary">
            Participant Login
          </Link>
          <Link href="/results" className="btn btn-secondary">
            Results
          </Link>
          {GOOGLE_FORM_URL && (
            <a href={GOOGLE_FORM_URL} className="btn btn-secondary" target="_blank" rel="noreferrer">
              Registration Form
            </a>
          )}
        </div>

        <p className="footer-note">
          Team leaders: sign in with your registered email to view your team&rsquo;s status, pitch
          order, results, and certificates.
        </p>
      </main>
    </>
  );
}
