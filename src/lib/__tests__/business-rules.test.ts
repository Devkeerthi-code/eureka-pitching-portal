import { describe, expect, it } from "vitest";
import { nextTeamId } from "@/lib/teamId";
import { parseTeamsCsv } from "@/lib/csv";

describe("nextTeamId", () => {
  it("starts at T001 when there are no existing teams", () => {
    expect(nextTeamId([])).toBe("EUREKA26-T001");
  });

  it("increments from the highest existing sequence number", () => {
    expect(nextTeamId(["EUREKA26-T001", "EUREKA26-T002", "EUREKA26-T005"])).toBe("EUREKA26-T006");
  });

  it("ignores IDs that don't match the expected prefix", () => {
    expect(nextTeamId(["SOMETHING-ELSE", "EUREKA26-T003"])).toBe("EUREKA26-T004");
  });
});

const HEADER =
  'Timestamp,"Startup/Team name","Name of Team leader/Primary contact","Email address","WhatsApp / Phone No.","College and Year ( only if the team lead is a student )","Number of Team Members","Have you registered on the Eureka portal using the provided referral code?","Select your Track:","Describe your startup in one sentence :","What problem are you solving ? ","What is your solution?","Who are your target customers ? ","What stage is your startup currently at ?","Type of Funding Stage ","What have you achieved so far ?","Website link :","Why is your team well suited to build this ?","Add any information that you feel is relevant :"';

function row(overrides: Partial<Record<string, string>> = {}): string {
  const fields: Record<string, string> = {
    Timestamp: "2026-08-13",
    "Startup/Team name": "Astro Ascend",
    "Name of Team leader/Primary contact": "Devkeerthi",
    "Email address": "leader@example.com",
    "WhatsApp / Phone No.": "+91 8217593048",
    "College and Year ( only if the team lead is a student )": "1st year",
    "Number of Team Members": "4",
    "Have you registered on the Eureka portal using the provided referral code?": "Yes",
    "Select your Track:": "AI and Deeptech",
    "Describe your startup in one sentence :": "desc",
    "What problem are you solving ? ": "problem",
    "What is your solution?": "solution",
    "Who are your target customers ? ": "customers",
    "What stage is your startup currently at ?": "MVP",
    "Type of Funding Stage ": "Bootstrapped",
    "What have you achieved so far ?": "achievements",
    "Website link :": "https://example.com",
    "Why is your team well suited to build this ?": "fit",
    "Add any information that you feel is relevant :": "extra",
    ...overrides
  };
  return [
    fields.Timestamp,
    fields["Startup/Team name"],
    fields["Name of Team leader/Primary contact"],
    fields["Email address"],
    fields["WhatsApp / Phone No."],
    fields["College and Year ( only if the team lead is a student )"],
    fields["Number of Team Members"],
    fields["Have you registered on the Eureka portal using the provided referral code?"],
    fields["Select your Track:"],
    fields["Describe your startup in one sentence :"],
    fields["What problem are you solving ? "],
    fields["What is your solution?"],
    fields["Who are your target customers ? "],
    fields["What stage is your startup currently at ?"],
    fields["Type of Funding Stage "],
    fields["What have you achieved so far ?"],
    fields["Website link :"],
    fields["Why is your team well suited to build this ?"],
    fields["Add any information that you feel is relevant :"]
  ]
    .map((v) => `"${(v ?? "").replace(/"/g, '""')}"`)
    .join(",");
}

describe("parseTeamsCsv", () => {
  it("parses a valid row into a team record", () => {
    const csv = `${HEADER}\n${row()}`;
    const result = parseTeamsCsv(csv);
    expect(result.missingColumns).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.team_name).toBe("Astro Ascend");
    expect(result.rows[0]?.leader_email).toBe("leader@example.com");
    expect(result.rows[0]?.team_size).toBe(4);
  });

  it("flags a row with an invalid email as an error, not a row", () => {
    const csv = `${HEADER}\n${row({ "Email address": "not-an-email" })}`;
    const result = parseTeamsCsv(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.message).toMatch(/invalid/);
  });

  it("flags a team size outside 1-7 as an error", () => {
    const csv = `${HEADER}\n${row({ "Number of Team Members": "9" })}`;
    const result = parseTeamsCsv(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors[0]?.message).toMatch(/between 1 and 7/);
  });

  it("detects duplicate emails within the same file", () => {
    const csv = `${HEADER}\n${row()}\n${row({ "Startup/Team name": "Other Team" })}`;
    const result = parseTeamsCsv(csv);
    expect(result.rows).toHaveLength(2);
    expect(result.duplicateEmailsInFile).toEqual(["leader@example.com"]);
  });

  it("reports missing required columns without throwing", () => {
    const csv = "Timestamp,Team\n2026,Alpha";
    const result = parseTeamsCsv(csv);
    expect(result.missingColumns.length).toBeGreaterThan(0);
    expect(result.rows).toHaveLength(0);
  });
});
