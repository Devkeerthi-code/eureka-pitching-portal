/**
 * Generates the next Team ID in the sequence EUREKA26-T001, T002, ...
 * given the list of Team IDs that already exist. Sequence numbers are
 * zero-padded to 3 digits (extends naturally past 999 if ever needed).
 */
export function nextTeamId(existingTeamIds: string[]): string {
  const prefix = "EUREKA26-T";
  let max = 0;

  for (const id of existingTeamIds) {
    if (!id.startsWith(prefix)) continue;
    const n = parseInt(id.slice(prefix.length), 10);
    if (!Number.isNaN(n) && n > max) max = n;
  }

  const next = max + 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}
