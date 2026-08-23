import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SignOutButton } from "@/components/SignOutButton";
import { TeamQr } from "@/components/TeamQr";
import type { CertificateRow, ResultRow, Team } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "participant" || !profile.team_id) redirect("/admin");

  const supabase = createClient();

  const { data: team } = await supabase
    .from("teams")
    .select("*")
    .eq("id", profile.team_id)
    .single<Team>();

  if (!team) {
    // Shouldn't happen given the DB constraint, but fail safe rather than crash.
    redirect("/login?error=not_registered");
  }

  const [{ data: result }, { data: certificates }] = await Promise.all([
    supabase.from("results").select("*").eq("team_id", team.id).eq("published", true).maybeSingle<ResultRow>(),
    supabase
      .from("certificates")
      .select("*")
      .eq("team_id", team.id)
      .eq("published", true)
      .returns<CertificateRow[]>()
  ]);

  const participationCert = certificates?.find((c) => c.certificate_type === "participation");
  const winnerCert = certificates?.find((c) => c.certificate_type === "winner");

  return (
    <>
      <SiteHeader
        right={
          <>
            <span className="hide-mobile">{team.leader_name}</span>
            <SignOutButton />
          </>
        }
      />
      <main className="container">
        <h1 className="page-title">Team Dashboard</h1>

        <h2 className="section-title">Team</h2>
        <div className="card card-grid">
          <div>
            <div className="label">Team Name</div>
            <div className="value">{team.team_name}</div>
          </div>
          <div>
            <div className="label">Team ID</div>
            <div className="value">
              <span className="id-tag">{team.team_id}</span>
            </div>
          </div>
          <div>
            <div className="label">Leader</div>
            <div className="value">{team.leader_name}</div>
          </div>
          <div>
            <div className="label">Team Size</div>
            <div className="value">{team.team_size}</div>
          </div>
        </div>

        <h2 className="section-title">Event</h2>
        <div className="card card-grid">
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
            <div className="value">3 min pitch · 5 min Q&amp;A</div>
          </div>
        </div>

        <h2 className="section-title">Status</h2>
        <div className="card">
          <div style={{ marginBottom: 12 }}>
            {team.checked_in ? (
              <span className="badge badge-success">✓ Checked In</span>
            ) : (
              <span className="badge badge-warning">Pending Check-In</span>
            )}
          </div>
          <div className="label">Pitch Order</div>
          <div className="value">{team.pitch_order ?? "Not assigned yet"}</div>
          <div className="label">Result</div>
          <div className="value">
            {result ? (
              <span className="badge badge-success">
                {result.position === "first" ? "1st Place" : result.position === "second" ? "2nd Place" : "3rd Place"}
              </span>
            ) : (
              "Not announced yet"
            )}
          </div>
        </div>

        <h2 className="section-title">Your Team QR</h2>
        <TeamQr teamId={team.team_id} />

        <h2 className="section-title">Certificates</h2>
        <div className="card">
          <div style={{ marginBottom: 10 }}>
            <div className="label">Participation Certificate</div>
            {participationCert ? (
              <a className="btn btn-secondary" href={`/api/certificates/download?type=participation`}>
                Download
              </a>
            ) : (
              <div className="state-message" style={{ padding: 0 }}>
                Not available yet.
              </div>
            )}
          </div>
          <div>
            <div className="label">Winner Certificate</div>
            {winnerCert ? (
              <a className="btn btn-secondary" href={`/api/certificates/download?type=winner`}>
                Download
              </a>
            ) : (
              <div className="state-message" style={{ padding: 0 }}>
                Not available yet.
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
