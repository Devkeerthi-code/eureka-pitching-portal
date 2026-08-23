import Papa from "papaparse";

/**
 * Column headers as they appear in the supplied Google Sheets export
 * ("Eureka - Pitching (Responses)"). Kept as named constants so header
 * changes only need to be updated in one place.
 */
export const CSV_COLUMNS = {
  timestamp: "Timestamp",
  teamName: "Startup/Team name",
  leaderName: "Name of Team leader/Primary contact",
  email: "Email address",
  phone: "WhatsApp / Phone No.",
  collegeYear: "College and Year ( only if the team lead is a student )",
  teamSize: "Number of Team Members",
  referralRegistered: "Have you registered on the Eureka portal using the provided referral code?",
  track: "Select your Track:",
  startupDescription: "Describe your startup in one sentence :",
  problem: "What problem are you solving ? ",
  solution: "What is your solution?",
  targetCustomers: "Who are your target customers ? ",
  startupStage: "What stage is your startup currently at ?",
  fundingStage: "Type of Funding Stage ",
  achievements: "What have you achieved so far ?",
  website: "Website link :",
  teamFit: "Why is your team well suited to build this ?",
  additionalInfo: "Add any information that you feel is relevant :"
} as const;

/** Fields that must be present and non-empty for a row to be importable. */
const REQUIRED_COLUMNS = [
  CSV_COLUMNS.teamName,
  CSV_COLUMNS.leaderName,
  CSV_COLUMNS.email,
  CSV_COLUMNS.teamSize
] as const;

export interface ParsedTeamRow {
  rowNumber: number; // 1-based, for error messages (excludes header row)
  team_name: string;
  leader_name: string;
  leader_email: string;
  leader_phone: string | null;
  college_year: string | null;
  team_size: number;
  track: string | null;
  startup_description: string | null;
  problem: string | null;
  solution: string | null;
  target_customers: string | null;
  startup_stage: string | null;
  funding_stage: string | null;
  achievements: string | null;
  website: string | null;
  team_fit: string | null;
  additional_information: string | null;
}

export interface CsvRowError {
  rowNumber: number;
  message: string;
}

export interface CsvParseResult {
  headers: string[];
  missingColumns: string[];
  rows: ParsedTeamRow[];
  errors: CsvRowError[];
  /** Emails that appear more than once within the file itself. */
  duplicateEmailsInFile: string[];
}

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Parses and validates the raw CSV text. Does not touch the database —
 * callers decide what to do with valid rows vs. reported errors.
 */
export function parseTeamsCsv(csvText: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true
  });

  const headers = parsed.meta.fields ?? [];
  const missingColumns = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));

  const rows: ParsedTeamRow[] = [];
  const errors: CsvRowError[] = [];
  const emailCounts = new Map<string, number>();

  parsed.data.forEach((raw, index) => {
    const rowNumber = index + 1;

    if (missingColumns.length > 0) return; // can't safely map this row

    const teamName = clean(raw[CSV_COLUMNS.teamName]);
    const leaderName = clean(raw[CSV_COLUMNS.leaderName]);
    const email = clean(raw[CSV_COLUMNS.email]);
    const teamSizeRaw = clean(raw[CSV_COLUMNS.teamSize]);
    const teamSize = teamSizeRaw ? parseInt(teamSizeRaw, 10) : NaN;

    const rowIssues: string[] = [];
    if (!teamName) rowIssues.push("missing team/startup name");
    if (!leaderName) rowIssues.push("missing team leader name");
    if (!email) rowIssues.push("missing email address");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      rowIssues.push("email address looks invalid");
    }
    if (!teamSizeRaw || Number.isNaN(teamSize)) {
      rowIssues.push("missing/invalid number of team members");
    } else if (teamSize < 1 || teamSize > 7) {
      rowIssues.push("team size must be between 1 and 7");
    }

    if (rowIssues.length > 0) {
      errors.push({ rowNumber, message: rowIssues.join("; ") });
      return;
    }

    const normalisedEmail = email!.toLowerCase();
    emailCounts.set(normalisedEmail, (emailCounts.get(normalisedEmail) ?? 0) + 1);

    const referral = clean(raw[CSV_COLUMNS.referralRegistered]);
    const additionalRaw = clean(raw[CSV_COLUMNS.additionalInfo]);
    const additional_information =
      referral || additionalRaw
        ? [
            referral ? `Registered on Eureka portal with referral code: ${referral}` : null,
            additionalRaw
          ]
            .filter(Boolean)
            .join("\n\n")
        : null;

    rows.push({
      rowNumber,
      team_name: teamName!,
      leader_name: leaderName!,
      leader_email: normalisedEmail,
      leader_phone: clean(raw[CSV_COLUMNS.phone]),
      college_year: clean(raw[CSV_COLUMNS.collegeYear]),
      team_size: teamSize,
      track: clean(raw[CSV_COLUMNS.track]),
      startup_description: clean(raw[CSV_COLUMNS.startupDescription]),
      problem: clean(raw[CSV_COLUMNS.problem]),
      solution: clean(raw[CSV_COLUMNS.solution]),
      target_customers: clean(raw[CSV_COLUMNS.targetCustomers]),
      startup_stage: clean(raw[CSV_COLUMNS.startupStage]),
      funding_stage: clean(raw[CSV_COLUMNS.fundingStage]),
      achievements: clean(raw[CSV_COLUMNS.achievements]),
      website: clean(raw[CSV_COLUMNS.website]),
      team_fit: clean(raw[CSV_COLUMNS.teamFit]),
      additional_information
    });
  });

  const duplicateEmailsInFile = [...emailCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([email]) => email);

  return { headers, missingColumns, rows, errors, duplicateEmailsInFile };
}
