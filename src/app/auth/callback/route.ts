import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles the redirect back from the Supabase magic-link email.
 * Exchanges the auth code for a session (sets cookies), then routes the
 * user to the right dashboard based on their profile role. If no profile
 * exists yet (e.g. their email wasn't imported as a team leader), they are
 * sent to a friendly "not registered" state instead of a raw error.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=invalid_link`);
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login?error=invalid_link`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    // Authenticated with Supabase, but no application profile exists for
    // this email — most likely their email wasn't in the imported roster.
    return NextResponse.redirect(`${origin}/login?error=not_registered`);
  }

  const destination = profile.role === "organiser" ? "/admin" : "/dashboard";
  return NextResponse.redirect(`${origin}${destination}`);
}
