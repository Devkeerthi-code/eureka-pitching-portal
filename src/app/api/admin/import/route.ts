import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireOrganiser, UnauthorisedError } from "@/lib/auth";
import { parseTeamsCsv, type ParsedTeamRow } from "@/lib/csv";
import { nextTeamId } from "@/lib/teamId";

/**
 * mode=preview: parses + validates the CSV and reports what WOULD happen —
 *   no database writes.
 * mode=commit: performs the same parse, then actually creates teams,
 *   auth users, and profiles for rows whose leader_email is new. Rows whose
 *   leader_email already belongs to an existing team are skipped (not
 *   updated) to avoid silently creating duplicate teams — the organiser can
 *   still edit that team manually from /admin/teams.
 */
export async function POST(request: Request) {
  try {
    await requireOrganiser();

    const formData = await request.formData();
    const mode = formData.get("mode") === "commit" ? "commit" : "preview";
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No CSV file uploaded." }, { status: 400 });
    }

    const csvText = await file.text();
    const parsed = parseTeamsCsv(csvText);

    if (parsed.missingColumns.length > 0) {
      return NextResponse.json(
        {
          error: `The CSV is missing required column(s): ${parsed.missingColumns.join(", ")}`,
          missingColumns: parsed.missingColumns
        },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const { data: existingTeams } = await supabase.from("teams").select("team_id, leader_email");
    const existingEmails = new Set((existingTeams ?? []).map((t) => t.leader_email.toLowerCase()));
    const existingTeamIds = (existingTeams ?? []).map((t) => t.team_id);

    const toCreate: ParsedTeamRow[] = [];
    const skippedExisting: ParsedTeamRow[] = [];

    for (const row of parsed.rows) {
      if (existingEmails.has(row.leader_email)) {
        skippedExisting.push(row);
      } else {
        toCreate.push(row);
      }
    }

    const summary = {
      totalRows: parsed.rows.length,
      toCreate: toCreate.length,
      skippedExisting: skippedExisting.map((r) => ({ rowNumber: r.rowNumber, email: r.leader_email })),
      rowErrors: parsed.errors,
      duplicateEmailsInFile: parsed.duplicateEmailsInFile
    };

    if (mode === "preview") {
      return NextResponse.json({
        ok: true,
        mode,
        summary,
        preview: toCreate.slice(0, 50) // cap payload size; full commit still processes all rows
      });
    }

    // ── commit ──────────────────────────────────────────────────────────
    const admin = createAdminClient();
    const created: string[] = [];
    const failed: { email: string; reason: string }[] = [];

    // Guard against duplicate emails within the same file when running twice.
    const seenThisRun = new Set<string>();
    let runningTeamIds = [...existingTeamIds];

    for (const row of toCreate) {
      if (seenThisRun.has(row.leader_email)) {
        failed.push({ email: row.leader_email, reason: "duplicate email within this CSV" });
        continue;
      }
      seenThisRun.add(row.leader_email);

      const teamId = nextTeamId(runningTeamIds);
      runningTeamIds = [...runningTeamIds, teamId];

      const { data: teamRow, error: teamError } = await admin
        .from("teams")
        .insert({
          team_id: teamId,
          team_name: row.team_name,
          leader_name: row.leader_name,
          leader_email: row.leader_email,
          leader_phone: row.leader_phone,
          college_year: row.college_year,
          team_size: row.team_size,
          track: row.track,
          startup_description: row.startup_description,
          problem: row.problem,
          solution: row.solution,
          target_customers: row.target_customers,
          startup_stage: row.startup_stage,
          funding_stage: row.funding_stage,
          achievements: row.achievements,
          website: row.website,
          team_fit: row.team_fit,
          additional_information: row.additional_information
        })
        .select("id")
        .single();

      if (teamError || !teamRow) {
        failed.push({ email: row.leader_email, reason: "could not create team record" });
        continue;
      }

      // Create (or reuse) the auth user for this leader email, then link a
      // participant profile. inviteUserByEmail both creates the user and
      // sends them an initial email; if the user already exists in auth
      // (e.g. re-import after a partial failure) we fall back to lookup.
      const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
        row.leader_email
      );

      let authUserId = invited?.user?.id;

      if (inviteError || !authUserId) {
        const { data: usersPage } = await admin.auth.admin.listUsers();
        authUserId = usersPage?.users.find(
          (u) => u.email?.toLowerCase() === row.leader_email
        )?.id;
      }

      if (!authUserId) {
        failed.push({ email: row.leader_email, reason: "could not create/find auth user" });
        continue;
      }

      const { error: profileError } = await admin.from("profiles").upsert({
        id: authUserId,
        email: row.leader_email,
        role: "participant",
        team_id: teamRow.id
      });

      if (profileError) {
        failed.push({ email: row.leader_email, reason: "could not create profile" });
        continue;
      }

      created.push(teamId);
    }

    return NextResponse.json({
      ok: true,
      mode,
      summary: { ...summary, created: created.length, failed }
    });
  } catch (err) {
    if (err instanceof UnauthorisedError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected error during import." }, { status: 500 });
  }
}
