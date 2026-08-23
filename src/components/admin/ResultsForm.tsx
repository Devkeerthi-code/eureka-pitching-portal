"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface TeamOption {
  team_id: string;
  team_name: string;
}

const POSITIONS: { key: "first" | "second" | "third"; label: string }[] = [
  { key: "first", label: "1st Place" },
  { key: "second", label: "2nd Place" },
  { key: "third", label: "3rd Place" }
];

export function ResultsForm({
  teams,
  current,
  published
}: {
  teams: TeamOption[];
  current: Partial<Record<"first" | "second" | "third", string>>;
  published: boolean;
}) {
  const router = useRouter();
  const [selection, setSelection] = useState(current);
  const [busy, setBusy] = useState<"save" | "publish" | "unpublish" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function saveDraft() {
    setBusy("save");
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selection)
    });
    const json = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(json.error ?? "Could not save draft.");
      return;
    }
    setMessage("Draft saved.");
    router.refresh();
  }

  async function publish() {
    setBusy("publish");
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/results/publish", { method: "POST" });
    const json = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(json.error ?? "Could not publish results.");
      return;
    }
    setMessage("Results published.");
    router.refresh();
  }

  async function unpublish() {
    setBusy("unpublish");
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/results/unpublish", { method: "POST" });
    const json = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(json.error ?? "Could not unpublish results.");
      return;
    }
    setMessage("Results unpublished.");
    router.refresh();
  }

  return (
    <div className="card">
      {error && <div className="error-box">{error}</div>}
      {message && <div className="success-box">{message}</div>}

      {published && (
        <div className="badge badge-success" style={{ marginBottom: 16 }}>
          Results Published
        </div>
      )}

      {POSITIONS.map((p) => (
        <div className="field" key={p.key}>
          <label htmlFor={p.key}>{p.label}</label>
          <select
            id={p.key}
            value={selection[p.key] ?? ""}
            onChange={(e) => setSelection((s) => ({ ...s, [p.key]: e.target.value || undefined }))}
          >
            <option value="">— Select team —</option>
            {teams.map((t) => (
              <option key={t.team_id} value={t.team_id}>
                {t.team_name} ({t.team_id})
              </option>
            ))}
          </select>
        </div>
      ))}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn btn-secondary" disabled={busy !== null} onClick={saveDraft}>
          {busy === "save" ? "Saving…" : "Save Draft"}
        </button>
        {published ? (
          <button className="btn btn-destructive" disabled={busy !== null} onClick={unpublish}>
            {busy === "unpublish" ? "Unpublishing…" : "Unpublish"}
          </button>
        ) : (
          <button className="btn btn-primary" disabled={busy !== null} onClick={publish}>
            {busy === "publish" ? "Publishing…" : "Publish Results"}
          </button>
        )}
      </div>
    </div>
  );
}
