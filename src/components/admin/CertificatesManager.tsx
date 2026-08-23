"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CertificateRow, CertificateType } from "@/lib/types";

interface TeamCertRow {
  team_id: string;
  team_name: string;
  participation: CertificateRow | null;
  winner: CertificateRow | null;
}

export function CertificatesManager({ teams }: { teams: TeamCertRow[] }) {
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.team_id ?? "");
  const selected = teams.find((t) => t.team_id === selectedTeamId) ?? null;

  return (
    <>
      <div className="field" style={{ maxWidth: 360 }}>
        <label htmlFor="team-select">Team</label>
        <select id="team-select" value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
          {teams.map((t) => (
            <option key={t.team_id} value={t.team_id}>
              {t.team_name} ({t.team_id})
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="card">
          <CertRow team={selected} type="participation" cert={selected.participation} />
          <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "16px 0" }} />
          <CertRow team={selected} type="winner" cert={selected.winner} />
        </div>
      )}
    </>
  );
}

function CertRow({
  team,
  type,
  cert
}: {
  team: TeamCertRow;
  type: CertificateType;
  cert: CertificateRow | null;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError(null);

    const formData = new FormData();
    formData.append("teamId", team.team_id);
    formData.append("certificateType", type);
    formData.append("file", file);

    const res = await fetch("/api/admin/certificates/upload", { method: "POST", body: formData });
    const json = await res.json();
    setBusy(false);

    if (!res.ok) {
      setError(json.error ?? "Upload failed.");
      return;
    }

    setFile(null);
    router.refresh();
  }

  async function togglePublish(published: boolean) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/certificates/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId: team.team_id, certificateType: type, published })
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Could not update status.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <div className="label">{type === "participation" ? "Participation Certificate" : "Winner Certificate"}</div>
      {error && <div className="error-box">{error}</div>}

      <div style={{ marginBottom: 8 }}>
        {!cert ? (
          <span className="badge">Not Uploaded</span>
        ) : cert.published ? (
          <span className="badge badge-success">Published</span>
        ) : (
          <span className="badge badge-warning">Uploaded, Not Published</span>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="btn btn-secondary" disabled={!file || busy} onClick={upload}>
          {cert ? "Replace" : "Upload"}
        </button>

        {cert && !cert.published && (
          <button className="btn btn-primary" disabled={busy} onClick={() => togglePublish(true)}>
            Publish
          </button>
        )}
        {cert && cert.published && (
          <button className="btn btn-destructive" disabled={busy} onClick={() => togglePublish(false)}>
            Unpublish
          </button>
        )}
      </div>
    </div>
  );
}
