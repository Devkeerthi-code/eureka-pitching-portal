import { createClient } from "@/lib/supabase/server";
import type { CertificateRow, Team } from "@/lib/types";
import { CertificatesManager } from "@/components/admin/CertificatesManager";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const supabase = createClient();

  const { data: teams } = await supabase
    .from("teams")
    .select("id, team_id, team_name")
    .order("team_id")
    .returns<Pick<Team, "id" | "team_id" | "team_name">[]>();

  const { data: certificates } = await supabase
    .from("certificates")
    .select("*")
    .returns<CertificateRow[]>();

  const certByKey = new Map((certificates ?? []).map((c) => [`${c.team_id}:${c.certificate_type}`, c]));

  const teamRows = (teams ?? []).map((t) => ({
    team_id: t.team_id,
    team_name: t.team_name,
    participation: certByKey.get(`${t.id}:participation`) ?? null,
    winner: certByKey.get(`${t.id}:winner`) ?? null
  }));

  return (
    <>
      <h1 className="page-title">Certificates</h1>
      <p className="state-message" style={{ padding: 0, marginBottom: 16 }}>
        Upload one team at a time. Uploading does not publish — publish explicitly once ready.
      </p>
      <CertificatesManager teams={teamRows} />
    </>
  );
}
