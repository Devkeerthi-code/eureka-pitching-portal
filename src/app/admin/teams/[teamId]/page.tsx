import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { CertificateRow, Team } from "@/lib/types";
import { TeamEditForm } from "@/components/admin/TeamEditForm";
import { CheckinPanel } from "@/components/admin/CheckinPanel";
import { TeamQr } from "@/components/TeamQr";

export const dynamic = "force-dynamic";

export default async function AdminTeamDetailPage({ params }: { params: { teamId: string } }) {
  const supabase = createClient();

  const { data: team } = await supabase
    .from("teams")
    .select("*")
    .eq("team_id", params.teamId)
    .single<Team>();

  if (!team) notFound();

  const { data: certificates } = await supabase
    .from("certificates")
    .select("*")
    .eq("team_id", team.id)
    .returns<CertificateRow[]>();

  const participation = certificates?.find((c) => c.certificate_type === "participation");
  const winner = certificates?.find((c) => c.certificate_type === "winner");

  return (
    <>
      <h1 className="page-title">
        {team.team_name} <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>· {team.team_id}</span>
      </h1>

      <h2 className="section-title">Check-In</h2>
      <div className="card">
        <CheckinPanel teamId={team.team_id} checkedIn={team.checked_in} checkedInAt={team.checked_in_at} />
      </div>

      <h2 className="section-title">Team QR</h2>
      <TeamQr teamId={team.team_id} />

      <h2 className="section-title">Certificate Status</h2>
      <div className="card card-grid">
        <div>
          <div className="label">Participation</div>
          <div className="value">
            {!participation ? (
              <span className="badge">Not Uploaded</span>
            ) : participation.published ? (
              <span className="badge badge-success">Published</span>
            ) : (
              <span className="badge badge-warning">Uploaded, Not Published</span>
            )}
          </div>
        </div>
        <div>
          <div className="label">Winner</div>
          <div className="value">
            {!winner ? (
              <span className="badge">Not Uploaded</span>
            ) : winner.published ? (
              <span className="badge badge-success">Published</span>
            ) : (
              <span className="badge badge-warning">Uploaded, Not Published</span>
            )}
          </div>
        </div>
      </div>
      <p className="footer-note" style={{ marginTop: 8 }}>
        Manage uploads and publishing from the <a href="/admin/certificates">Certificates</a> page.
      </p>

      <h2 className="section-title">Team Information</h2>
      <div className="card">
        <TeamEditForm team={team} />
      </div>
    </>
  );
}
