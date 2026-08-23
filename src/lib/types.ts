export type AppRole = "participant" | "organiser";

export type ResultPosition = "first" | "second" | "third";

export type CertificateType = "participation" | "winner";

export interface Team {
  id: string;
  team_id: string;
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
  checked_in: boolean;
  checked_in_at: string | null;
  checked_in_by: string | null;
  pitch_order: number | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  role: AppRole;
  team_id: string | null;
  created_at: string;
}

export interface ResultRow {
  id: string;
  team_id: string;
  position: ResultPosition;
  published: boolean;
  updated_at: string;
}

export interface CertificateRow {
  id: string;
  team_id: string;
  certificate_type: CertificateType;
  storage_path: string;
  published: boolean;
  uploaded_at: string;
  updated_at: string;
}

/** A minimal, public-safe view of a result, joined with team name only. */
export interface PublicResult {
  position: ResultPosition;
  team_name: string;
}
