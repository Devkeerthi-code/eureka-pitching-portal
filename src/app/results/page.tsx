import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import type { ResultPosition } from "@/lib/types";

export const dynamic = "force-dynamic";

const POSITION_LABEL: Record<ResultPosition, string> = {
  first: "1",
  second: "2",
  third: "3"
};

const POSITION_ORDER: ResultPosition[] = ["first", "second", "third"];

export default async function ResultsPage() {
  const supabase = createClient();

  // Public/anon read — RLS only exposes rows where published = true.
  const { data: results } = await supabase
    .from("results")
    .select("position, published, teams(team_name)")
    .eq("published", true);

  const byPosition = new Map<ResultPosition, string>();
  for (const row of results ?? []) {
    const teamName = (row as any).teams?.team_name as string | undefined;
    if (teamName) byPosition.set(row.position as ResultPosition, teamName);
  }

  const hasResults = byPosition.size > 0;

  return (
    <>
      <SiteHeader />
      <main className="container" style={{ maxWidth: 480 }}>
        <h1 className="page-title">Eureka! Pitching 2026</h1>
        <h2 className="section-title" style={{ marginTop: 8 }}>
          Results
        </h2>

        {!hasResults ? (
          <p className="state-message">Results have not been published yet.</p>
        ) : (
          <div className="card">
            {POSITION_ORDER.filter((p) => byPosition.has(p)).map((position) => (
              <div key={position} style={{ display: "flex", gap: 14, padding: "8px 0" }}>
                <div style={{ fontWeight: 700, fontSize: 20, width: 24 }}>{POSITION_LABEL[position]}</div>
                <div style={{ fontSize: 16 }}>{byPosition.get(position)}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
