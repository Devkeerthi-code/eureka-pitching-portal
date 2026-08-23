"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CheckinPanel({
  teamId,
  checkedIn,
  checkedInAt
}: {
  teamId: string;
  checkedIn: boolean;
  checkedInAt: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/teams/${encodeURIComponent(teamId)}/checkin`, { method: "POST" });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Could not check in this team.");
      return;
    }
    router.refresh();
  }

  if (checkedIn) {
    return (
      <div>
        <span className="badge badge-success">✓ Checked In</span>
        {checkedInAt && (
          <div className="field-hint" style={{ marginTop: 6 }}>
            {new Date(checkedInAt).toLocaleString()}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      {error && <div className="error-box">{error}</div>}
      <span className="badge badge-warning" style={{ marginBottom: 10, display: "inline-block" }}>
        Pending
      </span>
      <div>
        <button className="btn btn-primary" disabled={busy} onClick={confirm}>
          {busy ? "Checking in…" : "Confirm Check-In"}
        </button>
      </div>
    </div>
  );
}
