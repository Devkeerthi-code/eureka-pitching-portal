import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export class UnauthorisedError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

/**
 * Returns the current session's profile (role + team_id), or null if not
 * logged in. Always reads through the RLS-scoped server client, so a user
 * can only ever fetch their own profile row here.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) return null;
  return profile as Profile;
}

/** Throws UnauthorisedError unless the current user is an organiser. */
export async function requireOrganiser(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) throw new UnauthorisedError("You must be signed in.", 401);
  if (profile.role !== "organiser") {
    throw new UnauthorisedError("Organiser access required.", 403);
  }
  return profile;
}

/** Throws UnauthorisedError unless the current user is a participant, and returns their team_id. */
export async function requireParticipant(): Promise<Profile & { team_id: string }> {
  const profile = await getCurrentProfile();
  if (!profile) throw new UnauthorisedError("You must be signed in.", 401);
  if (profile.role !== "participant" || !profile.team_id) {
    throw new UnauthorisedError("Participant access required.", 403);
  }
  return profile as Profile & { team_id: string };
}
