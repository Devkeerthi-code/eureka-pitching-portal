import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireParticipant, UnauthorisedError } from "@/lib/auth";
import { CERTIFICATES_BUCKET } from "@/lib/certificates";
import type { CertificateType } from "@/lib/types";

const VALID_TYPES: CertificateType[] = ["participation", "winner"];

/**
 * Issues a short-lived signed URL for the caller's OWN team's certificate,
 * and only if that certificate has been published. This is the only path
 * by which a participant can reach a certificate file — direct storage
 * access is not granted to participants (see migration 0001, storage
 * policies), so this authorisation check is load-bearing, not cosmetic.
 */
export async function GET(request: Request) {
  try {
    const participant = await requireParticipant();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    if (!type || !VALID_TYPES.includes(type as CertificateType)) {
      return NextResponse.json({ error: "Invalid certificate type." }, { status: 400 });
    }

    const supabase = createClient();
    const { data: cert, error } = await supabase
      .from("certificates")
      .select("storage_path, published, team_id")
      .eq("team_id", participant.team_id)
      .eq("certificate_type", type)
      .eq("published", true)
      .maybeSingle();

    if (error || !cert) {
      return NextResponse.json({ error: "Certificate not available." }, { status: 404 });
    }

    // Belt-and-braces: the query above already filters by the caller's own
    // team_id, but re-assert it explicitly before ever touching storage.
    if (cert.team_id !== participant.team_id) {
      return NextResponse.json({ error: "Certificate not available." }, { status: 404 });
    }

    const admin = createAdminClient();
    const { data: signed, error: signError } = await admin.storage
      .from(CERTIFICATES_BUCKET)
      .createSignedUrl(cert.storage_path, 60); // 60 seconds — just enough to redirect and fetch

    if (signError || !signed) {
      return NextResponse.json({ error: "Could not generate a download link." }, { status: 500 });
    }

    return NextResponse.redirect(signed.signedUrl);
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
