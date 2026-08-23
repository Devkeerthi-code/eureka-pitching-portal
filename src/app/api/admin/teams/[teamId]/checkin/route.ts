import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";

/**
 * Confirms check-in for a single team, identified by its business Team ID
 * (e.g. EUREKA26-T004). Scanning a QR only ever resolves the team for
 * display — this endpoint is the explicit organiser confirmation step.
 */
export async function POST(request: Request, { params }: { params: { teamId: string } }) {
  try {
    const organiser = await requireOrganiser();
    const supabase = createClient();

    const { data: team, error: findError } = await supabase
      .from("teams")
      .select("id, checked_in")
      .eq("team_id", params.teamId)
      .single();

    if (findError || !team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    if (team.checked_in) {
      return NextResponse.json({ error: "This team is already checked in." }, { status: 409 });
    }

    const { error: updateError } = await supabase
      .from("teams")
      .update({
        checked_in: true,
        checked_in_at: new Date().toISOString(),
        checked_in_by: organiser.id
      })
      .eq("id", team.id);

    if (updateError) {
      return NextResponse.json({ error: "Could not check in this team." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
