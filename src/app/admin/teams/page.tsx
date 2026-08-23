import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Team } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminTeamsPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const supabase = createClient();
  const q = searchParams.q?.trim() ?? "";

  let query = supabase.from("teams").select("*").order("team_id", { ascending: true });
  if (q) {
    query = query.or(
      `team_name.ilike.%${q}%,leader_name.ilike.%${q}%,team_id.ilike.%${q}%`
    );
  }

  const { data: teams } = await query.returns<Team[]>();

  return (
    <>
      <h1 className="page-title">Teams</h1>

      <form method="get" className="field" style={{ maxWidth: 360 }}>
        <input type="text" name="q" placeholder="Search by team, leader, or Team ID" defaultValue={q} />
      </form>

      {!teams || teams.length === 0 ? (
        <p className="state-message">No teams found.</p>
      ) : (
        <>
          <table className="data-table hide-mobile">
            <thead>
              <tr>
                <th>Team</th>
                <th>Leader</th>
                <th>Team ID</th>
                <th>Pitch</th>
                <th>Check-in</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => (
                <tr key={team.id}>
                  <td>
                    <Link href={`/admin/teams/${team.team_id}`}>{team.team_name}</Link>
                  </td>
                  <td>{team.leader_name}</td>
                  <td>
                    <span className="id-tag">{team.team_id}</span>
                  </td>
                  <td>{team.pitch_order ?? "—"}</td>
                  <td>
                    {team.checked_in ? (
                      <span className="badge badge-success">✓</span>
                    ) : (
                      <span className="badge badge-warning">Pending</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="hide-desktop">
            {teams.map((team) => (
              <Link key={team.id} href={`/admin/teams/${team.team_id}`} className="list-row">
                <div>
                  <div className="list-row-title">{team.team_name}</div>
                  <div className="list-row-sub">
                    {team.team_id} · {team.leader_name}
                  </div>
                </div>
                {team.checked_in ? (
                  <span className="badge badge-success">✓</span>
                ) : (
                  <span className="badge badge-warning">Pending</span>
                )}
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
