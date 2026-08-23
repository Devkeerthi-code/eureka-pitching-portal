import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";
import type { ResultPosition } from "@/lib/types";

const POSITIONS: ResultPosition[] = ["first", "second", "third"];

/** Saves the 1st/2nd/3rd place selections as a draft (published stays false unless already true). */
export async function POST(request: Request) {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const body = (await request.json()) as Partial<Record<ResultPosition, string>>;

    const selections = POSITIONS.map((p) => ({ position: p, teamId: body[p] })).filter((s) => s.teamId);

    if (selections.length === 0) {
      return NextResponse.json({ error: "Select at least one team." }, { status: 400 });
    }

    const teamIds = selections.map((s) => s.teamId as string);
    if (new Set(teamIds).size !== teamIds.length) {
      return NextResponse.json({ error: "The same team cannot hold two positions." }, { status: 400 });
    }

    // Resolve business team_id -> internal uuid.
    const { data: teams, error: teamsError } = await supabase
      .from("teams")
      .select("id, team_id")
      .in("team_id", teamIds);

    if (teamsError || !teams || teams.length !== teamIds.length) {
      return NextResponse.json({ error: "One or more selected teams could not be found." }, { status: 400 });
    }

    const idByTeamId = new Map(teams.map((t) => [t.team_id, t.id]));

    for (const selection of selections) {
      const internalId = idByTeamId.get(selection.teamId as string);
      const { error } = await supabase
        .from("results")
        .upsert(
          { position: selection.position, team_id: internalId },
          { onConflict: "position" }
        );
      if (error) {
        return NextResponse.json({ error: "Could not save results." }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
