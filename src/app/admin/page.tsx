import { createClient } from "@/lib/supabase/server";
import type { Team } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = createClient();

  const { data: teams } = await supabase.from("teams").select("checked_in").returns<Pick<Team, "checked_in">[]>();
  const { data: results } = await supabase.from("results").select("published");
  const { data: certificates } = await supabase.from("certificates").select("published");

  const totalTeams = teams?.length ?? 0;
  const checkedIn = teams?.filter((t) => t.checked_in).length ?? 0;
  const pending = totalTeams - checkedIn;

  const resultsPublished = (results?.length ?? 0) > 0 && results!.every((r) => r.published);
  const resultsStatus = (results?.length ?? 0) === 0 ? "Not set" : resultsPublished ? "Published" : "Draft";

  const certsPublishedCount = certificates?.filter((c) => c.published).length ?? 0;
  const certsTotal = certificates?.length ?? 0;

  return (
    <>
      <h1 className="page-title">Overview</h1>
      <div className="stat-row">
        <div className="stat">
          <div className="stat-value">{totalTeams}</div>
          <div className="stat-label">Teams</div>
        </div>
        <div className="stat">
          <div className="stat-value">{checkedIn}</div>
          <div className="stat-label">Checked In</div>
        </div>
        <div className="stat">
          <div className="stat-value">{pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat">
          <div className="stat-value">{resultsStatus}</div>
          <div className="stat-label">Results</div>
        </div>
        <div className="stat">
          <div className="stat-value">
            {certsPublishedCount}/{certsTotal}
          </div>
          <div className="stat-label">Certificates Published</div>
        </div>
      </div>
    </>
  );
}
