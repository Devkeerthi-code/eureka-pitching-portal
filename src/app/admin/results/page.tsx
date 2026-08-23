import { createClient } from "@/lib/supabase/server";
import type { ResultPosition, Team } from "@/lib/types";
import { ResultsForm } from "@/components/admin/ResultsForm";

export const dynamic = "force-dynamic";

export default async function AdminResultsPage() {
  const supabase = createClient();

  const { data: teams } = await supabase
    .from("teams")
    .select("id, team_id, team_name")
    .order("team_id")
    .returns<Pick<Team, "id" | "team_id" | "team_name">[]>();

  const { data: results } = await supabase.from("results").select("position, published, teams(team_id)");

  const current: Partial<Record<ResultPosition, string>> = {};
  let anyPublished = false;
  for (const row of results ?? []) {
    const teamBusinessId = (row as any).teams?.team_id as string | undefined;
    if (teamBusinessId) current[row.position as ResultPosition] = teamBusinessId;
    if (row.published) anyPublished = true;
  }

  return (
    <>
      <h1 className="page-title">Results</h1>
      <ResultsForm
        teams={(teams ?? []).map((t) => ({ team_id: t.team_id, team_name: t.team_name }))}
        current={current}
        published={anyPublished}
      />
    </>
  );
}
