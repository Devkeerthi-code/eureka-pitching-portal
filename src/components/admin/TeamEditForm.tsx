"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Team } from "@/lib/types";

const TEXT_FIELDS: { key: keyof Team; label: string; multiline?: boolean }[] = [
  { key: "team_name", label: "Team / Startup Name" },
  { key: "leader_name", label: "Leader Name" },
  { key: "leader_email", label: "Leader Email" },
  { key: "leader_phone", label: "Leader Phone" },
  { key: "college_year", label: "College / Year" },
  { key: "track", label: "Track" },
  { key: "startup_description", label: "Startup Description", multiline: true },
  { key: "problem", label: "Problem", multiline: true },
  { key: "solution", label: "Solution", multiline: true },
  { key: "target_customers", label: "Target Customers", multiline: true },
  { key: "startup_stage", label: "Startup Stage" },
  { key: "funding_stage", label: "Funding Stage" },
  { key: "achievements", label: "Achievements", multiline: true },
  { key: "website", label: "Website" },
  { key: "team_fit", label: "Why This Team Is Suited", multiline: true },
  { key: "additional_information", label: "Additional Information", multiline: true }
];

export function TeamEditForm({ team }: { team: Team }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(TEXT_FIELDS.map((f) => [f.key, (team[f.key] as string) ?? ""]))
  );
  const [teamSize, setTeamSize] = useState(String(team.team_size));
  const [pitchOrder, setPitchOrder] = useState(team.pitch_order ? String(team.pitch_order) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const body: Record<string, unknown> = { ...values, team_size: Number(teamSize) };
    body.pitch_order = pitchOrder.trim() === "" ? null : Number(pitchOrder);

    const res = await fetch(`/api/admin/teams/${encodeURIComponent(team.team_id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const json = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(json.error ?? "Could not save changes.");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error-box">{error}</div>}
      {saved && <div className="success-box">Saved.</div>}

      <div className="field" style={{ maxWidth: 160 }}>
        <label htmlFor="pitch_order">Pitch Order</label>
        <input
          id="pitch_order"
          type="number"
          min={1}
          value={pitchOrder}
          onChange={(e) => setPitchOrder(e.target.value)}
          placeholder="Not assigned"
        />
      </div>

      <div className="field" style={{ maxWidth: 160 }}>
        <label htmlFor="team_size">Team Size</label>
        <input
          id="team_size"
          type="number"
          min={1}
          max={7}
          value={teamSize}
          onChange={(e) => setTeamSize(e.target.value)}
        />
      </div>

      {TEXT_FIELDS.map((f) => (
        <div className="field" key={f.key as string}>
          <label htmlFor={f.key as string}>{f.label}</label>
          {f.multiline ? (
            <textarea
              id={f.key as string}
              rows={3}
              value={values[f.key as string]}
              onChange={(e) => setValues((v) => ({ ...v, [f.key as string]: e.target.value }))}
            />
          ) : (
            <input
              id={f.key as string}
              type="text"
              value={values[f.key as string]}
              onChange={(e) => setValues((v) => ({ ...v, [f.key as string]: e.target.value }))}
            />
          )}
        </div>
      ))}

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
