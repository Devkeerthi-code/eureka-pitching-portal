/**
 * One-off script to provision organiser accounts. Run with:
 *
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     npx tsx scripts/seed-organisers.ts organiser1@example.com organiser2@example.com ...
 *
 * Creates (or reuses) an auth user per email via an invite email, then
 * upserts a profiles row with role='organiser' and team_id=null.
 * Organiser accounts are intentionally NOT created through any public
 * signup flow — this script (run manually by a developer with the
 * service-role key) is the only provisioning path, matching AGENTS.md.
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  const emails = process.argv.slice(2);
  if (emails.length === 0) {
    console.error("Usage: npx tsx scripts/seed-organisers.ts email1 email2 ...");
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

  for (const rawEmail of emails) {
    const email = rawEmail.trim().toLowerCase();
    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email);

    let userId = invited?.user?.id;
    if (inviteError || !userId) {
      const { data: usersPage } = await admin.auth.admin.listUsers();
      userId = usersPage?.users.find((u) => u.email?.toLowerCase() === email)?.id;
    }

    if (!userId) {
      console.error(`✗ ${email}: could not create/find auth user`);
      continue;
    }

    const { error: profileError } = await admin
      .from("profiles")
      .upsert({ id: userId, email, role: "organiser", team_id: null });

    if (profileError) {
      console.error(`✗ ${email}: ${profileError.message}`);
      continue;
    }

    console.log(`✓ ${email} provisioned as organiser`);
  }
}

main();
