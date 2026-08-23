"use client";

import { useState } from "react";

interface TeamHit {
  id: string;
  team_id: string;
  team_name: string;
  leader_name: string;
  checked_in: boolean;
  pitch_order: number | null;
}

export default function AdminCheckinPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TeamHit[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyTeamId, setBusyTeamId] = useState<string | null>(null);

  async function search(q: string) {
    setQuery(q);
    setError(null);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    const res = await fetch(`/api/admin/teams/search?q=${encodeURIComponent(q)}`);
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Search failed.");
      return;
    }
    setResults(json.teams);
  }

  async function confirmCheckin(teamId: string) {
    setBusyTeamId(teamId);
    setError(null);
    setMessage(null);

    const res = await fetch(`/api/admin/teams/${encodeURIComponent(teamId)}/checkin`, { method: "POST" });
    const json = await res.json();
    setBusyTeamId(null);

    if (!res.ok) {
      setError(json.error ?? "Could not check in this team.");
      return;
    }

    setMessage(`${teamId} checked in.`);
    setResults((prev) => prev.map((t) => (t.team_id === teamId ? { ...t, checked_in: true } : t)));
  }

  return (
    <>
      <h1 className="page-title">Check-In</h1>
      <p className="state-message" style={{ padding: 0, marginBottom: 16 }}>
        Search by Team ID, team name, or leader name. Scanning/finding a team does not check it in —
        you must confirm.
      </p>

      {error && <div className="error-box">{error}</div>}
      {message && <div className="success-box">{message}</div>}

      <div className="field" style={{ maxWidth: 400 }}>
        <input
          type="text"
          placeholder="Enter Team ID, team name, or leader name"
          value={query}
          onChange={(e) => search(e.target.value)}
          autoFocus
        />
      </div>

      {results.length === 0 && query.trim() && (
        <p className="state-message">No matching teams found.</p>
      )}

      {results.map((team) => (
        <div key={team.id} className="card">
          <div className="list-row-title">{team.team_name}</div>
          <div className="list-row-sub" style={{ marginBottom: 10 }}>
            {team.team_id} · Leader: {team.leader_name}
            {team.pitch_order ? ` · Pitch Order ${team.pitch_order}` : ""}
          </div>
          {team.checked_in ? (
            <span className="badge badge-success">✓ Already Checked In</span>
          ) : (
            <button
              className="btn btn-primary"
              disabled={busyTeamId === team.team_id}
              onClick={() => confirmCheckin(team.team_id)}
            >
              {busyTeamId === team.team_id ? "Checking in…" : "Confirm Check-In"}
            </button>
          )}
        </div>
      ))}
    </>
  );
}
