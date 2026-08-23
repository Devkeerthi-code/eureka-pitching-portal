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
        <h1 className="page-title">Eureka! Pitching</h1>

        <div className="card">
          <div className="card-grid">
            <div>
              <div className="label">Date</div>
              <div className="value">24 August 2026</div>
            </div>
            <div>
              <div className="label">Venue</div>
              <div className="value">RVCE — CS CRB 303</div>
            </div>
            <div>
              <div className="label">Format</div>
              <div className="value">3 min pitch · 5 min jury Q&amp;A</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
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
