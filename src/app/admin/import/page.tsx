"use client";

import { useState } from "react";

interface PreviewSummary {
  totalRows: number;
  toCreate: number;
  skippedExisting: { rowNumber: number; email: string }[];
  rowErrors: { rowNumber: number; message: string }[];
  duplicateEmailsInFile: string[];
  created?: number;
  failed?: { email: string; reason: string }[];
}

export default function AdminImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<PreviewSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [committed, setCommitted] = useState(false);

  async function runImport(mode: "preview" | "commit") {
    if (!file) return;
    setBusy(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode);

    const res = await fetch("/api/admin/import", { method: "POST", body: formData });
    const json = await res.json();

    setBusy(false);

    if (!res.ok) {
      setError(json.error ?? "Import failed.");
      return;
    }

    setSummary(json.summary);
    if (mode === "commit") setCommitted(true);
  }

  return (
    <>
      <h1 className="page-title">Import Registration CSV</h1>
      <p className="state-message" style={{ padding: 0, marginBottom: 16 }}>
        Export the Google Sheets form responses as CSV, then upload it here. Preview first — nothing
        is written to the database until you confirm the import.
      </p>

      {error && <div className="error-box">{error}</div>}

      <div className="field">
        <label htmlFor="csv">CSV file</label>
        <input
          id="csv"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setSummary(null);
            setCommitted(false);
          }}
        />
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-secondary" disabled={!file || busy} onClick={() => runImport("preview")}>
          Preview
        </button>
        {summary && !committed && (
          <button className="btn btn-primary" disabled={busy} onClick={() => runImport("commit")}>
            Confirm Import
          </button>
        )}
      </div>

      {summary && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-grid">
            <div>
              <div className="label">Rows in file</div>
              <div className="value">{summary.totalRows}</div>
            </div>
            <div>
              <div className="label">{committed ? "Created" : "Will be created"}</div>
              <div className="value">{committed ? summary.created : summary.toCreate}</div>
            </div>
            <div>
              <div className="label">Skipped (already registered)</div>
              <div className="value">{summary.skippedExisting.length}</div>
            </div>
            <div>
              <div className="label">Row errors</div>
              <div className="value">{summary.rowErrors.length}</div>
            </div>
          </div>

          {summary.duplicateEmailsInFile.length > 0 && (
            <div className="error-box">
              Duplicate emails within the file: {summary.duplicateEmailsInFile.join(", ")}
            </div>
          )}

          {summary.rowErrors.length > 0 && (
            <>
              <h2 className="section-title">Row Errors</h2>
              <ul>
                {summary.rowErrors.map((e) => (
                  <li key={e.rowNumber}>
                    Row {e.rowNumber}: {e.message}
                  </li>
                ))}
              </ul>
            </>
          )}

          {summary.failed && summary.failed.length > 0 && (
            <>
              <h2 className="section-title">Failed During Import</h2>
              <ul>
                {summary.failed.map((f) => (
                  <li key={f.email}>
                    {f.email}: {f.reason}
                  </li>
                ))}
              </ul>
            </>
          )}

          {committed && (
            <div className="success-box" style={{ marginTop: 12 }}>
              Import complete. New teams are visible under Teams.
            </div>
          )}
        </div>
      )}
    </>
  );
}
