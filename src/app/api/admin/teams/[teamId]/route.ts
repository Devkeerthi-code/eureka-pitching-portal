import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";
import type { Team } from "@/lib/types";

const EDITABLE_FIELDS = [
  "team_name",
  "leader_name",
  "leader_email",
  "leader_phone",
  "college_year",
  "team_size",
  "track",
  "startup_description",
  "problem",
  "solution",
  "target_customers",
  "startup_stage",
  "funding_stage",
  "achievements",
  "website",
  "team_fit",
  "additional_information",
  "pitch_order"
] as const satisfies readonly (keyof Team)[];

export async function PATCH(request: Request, { params }: { params: { teamId: string } }) {
  try {
    await requireOrganiser();
    const supabase = createClient();
    const body = await request.json();

    const update: Record<string, unknown> = {};
    for (const field of EDITABLE_FIELDS) {
      if (field in body) update[field] = body[field];
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "No editable fields supplied." }, { status: 400 });
    }

    if ("team_size" in update) {
      const size = Number(update.team_size);
      if (!Number.isInteger(size) || size < 1 || size > 7) {
        return NextResponse.json({ error: "Team size must be between 1 and 7." }, { status: 400 });
      }
    }

    if ("pitch_order" in update && update.pitch_order !== null) {
      const order = Number(update.pitch_order);
      if (!Number.isInteger(order) || order < 1) {
        return NextResponse.json({ error: "Pitch order must be a positive whole number." }, { status: 400 });
      }
      update.pitch_order = order;
    }

    const { error } = await supabase.from("teams").update(update).eq("team_id", params.teamId);

    if (error) {
      return NextResponse.json({ error: "Could not save changes." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
