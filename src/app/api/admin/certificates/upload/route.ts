import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";
import { CERTIFICATES_BUCKET, certificateStoragePath } from "@/lib/certificates";
import type { CertificateType } from "@/lib/types";

const VALID_TYPES: CertificateType[] = ["participation", "winner"];

/**
 * Uploads one certificate PDF for one team. Uploading never publishes the
 * certificate — that is a separate, explicit action (see ../publish/route.ts).
 */
export async function POST(request: Request) {
  try {
    await requireOrganiser();
    const supabase = createClient();

    const formData = await request.formData();
    const teamBusinessId = formData.get("teamId");
    const certificateType = formData.get("certificateType");
    const file = formData.get("file");

    if (typeof teamBusinessId !== "string" || !teamBusinessId) {
      return NextResponse.json({ error: "Missing team." }, { status: 400 });
    }
    if (typeof certificateType !== "string" || !VALID_TYPES.includes(certificateType as CertificateType)) {
      return NextResponse.json({ error: "Invalid certificate type." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Certificates must be PDF files." }, { status: 400 });
    }

    const { data: team, error: teamError } = await supabase
      .from("teams")
      .select("id, team_id")
      .eq("team_id", teamBusinessId)
      .single();

    if (teamError || !team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    const type = certificateType as CertificateType;
    const path = certificateStoragePath(team.team_id, type);
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(CERTIFICATES_BUCKET)
      .upload(path, bytes, { contentType: "application/pdf", upsert: true });

    if (uploadError) {
      return NextResponse.json({ error: "Could not upload the file to storage." }, { status: 500 });
    }

    const { error: dbError } = await supabase.from("certificates").upsert(
      {
        team_id: team.id,
        certificate_type: type,
        storage_path: path,
        published: false // uploading never auto-publishes
      },
      { onConflict: "team_id,certificate_type" }
    );

    if (dbError) {
      return NextResponse.json({ error: "File uploaded, but could not record it." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
