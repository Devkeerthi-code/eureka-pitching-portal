import type { CertificateType } from "@/lib/types";

export const CERTIFICATES_BUCKET = process.env.CERTIFICATES_BUCKET ?? "certificates";

/** Storage path convention: <team_id>/<certificate_type>.pdf, e.g. EUREKA26-T004/winner.pdf */
export function certificateStoragePath(teamBusinessId: string, type: CertificateType): string {
  return `${teamBusinessId}/${type}.pdf`;
}
