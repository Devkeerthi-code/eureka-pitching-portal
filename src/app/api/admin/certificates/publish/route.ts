import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";
import type { CertificateType } from "@/lib/types";

const VALID_TYPES: CertificateType[] = ["participation", "winner"];

export async function POST(request: Request) {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const body = await request.json();
    const { teamId, certificateType, published } = body as {
      teamId?: string;
      certificateType?: string;
      published?: boolean;
    };

    if (!teamId || !certificateType || !VALID_TYPES.includes(certificateType as CertificateType)) {
      return NextResponse.json({ error: "Missing/invalid parameters." }, { status: 400 });
    }

    const { data: team, error: teamError } = await supabase
      .from("teams")
      .select("id")
      .eq("team_id", teamId)
      .single();

    if (teamError || !team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    const { error } = await supabase
      .from("certificates")
      .update({ published: Boolean(published) })
      .eq("team_id", team.id)
      .eq("certificate_type", certificateType);

    if (error) {
      return NextResponse.json({ error: "Could not update certificate status." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
