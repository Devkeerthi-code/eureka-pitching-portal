import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const exact = searchParams.get("exact") === "true";

    if (!q) return NextResponse.json({ teams: [] });

    let query = supabase
      .from("teams")
      .select("id, team_id, team_name, leader_name, checked_in, pitch_order")
      .limit(10);

    query = exact
      ? query.eq("team_id", q)
      : query.or(`team_id.ilike.%${q}%,team_name.ilike.%${q}%,leader_name.ilike.%${q}%`);

    const { data: teams, error } = await query;

    if (error) {
      return NextResponse.json({ error: "Search failed." }, { status: 500 });
    }

    return NextResponse.json({ teams: teams ?? [] });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
