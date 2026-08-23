"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BrowserQRCodeReader } from "@zxing/browser";

interface TeamHit {
  team_id: string;
  team_name: string;
  leader_name: string;
  checked_in: boolean;
}

export default function AdminScanPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [foundTeam, setFoundTeam] = useState<TeamHit | null>(null);
  const [manualId, setManualId] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const reader = new BrowserQRCodeReader();
    let stop: (() => void) | undefined;
    let cancelled = false;

    BrowserQRCodeReader.listVideoInputDevices()
      .then((devices) => {
        if (cancelled || devices.length === 0) {
          setScanError("No camera found — use manual entry below.");
          return;
        }
        return reader.decodeFromVideoDevice(undefined, videoRef.current!, (result, err, controls) => {
          if (result) {
            lookupTeam(result.getText(), true);
          }
          stop = () => controls.stop();
        });
      })
      .catch(() => {
        if (!cancelled) setScanError("Camera unavailable — use manual entry below.");
      });

    return () => {
      cancelled = true;
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function lookupTeam(teamId: string, exact: boolean) {
    setLookupError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/teams/search?q=${encodeURIComponent(teamId)}&exact=${exact}`);
    const json = await res.json();
    if (!res.ok) {
      setLookupError(json.error ?? "Lookup failed.");
      return;
    }
    if (!json.teams || json.teams.length === 0) {
      setLookupError(`No team found for "${teamId}".`);
      setFoundTeam(null);
      return;
    }
    setFoundTeam(json.teams[0]);
  }

  async function confirmCheckin() {
    if (!foundTeam) return;
    setBusy(true);
    setLookupError(null);
    const res = await fetch(`/api/admin/teams/${encodeURIComponent(foundTeam.team_id)}/checkin`, {
      method: "POST"
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setLookupError(json.error ?? "Could not check in.");
      return;
    }
    setMessage(`✓ ${foundTeam.team_id} checked in.`);
    setFoundTeam({ ...foundTeam, checked_in: true });
  }

  return (
    <>
      <h1 className="page-title">Scan Team QR</h1>

      {!foundTeam && (
        <>
          <div style={{ maxWidth: 420, border: "1px solid var(--color-border)", borderRadius: 6, overflow: "hidden" }}>
            <video ref={videoRef} style={{ width: "100%", display: "block" }} muted playsInline />
          </div>
          {scanError && <p className="state-message">{scanError}</p>}
          <p className="state-message">Point the camera at the team QR.</p>

          <h2 className="section-title">Enter Team ID Manually</h2>
          {lookupError && <div className="error-box">{lookupError}</div>}
          <div style={{ display: "flex", gap: 8, maxWidth: 420 }}>
            <input
              type="text"
              placeholder="EUREKA26-T004"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              style={{
                flex: 1,
                padding: "9px 10px",
                border: "1px solid var(--color-border-strong)",
                borderRadius: 6
              }}
            />
            <button className="btn btn-secondary" onClick={() => lookupTeam(manualId.trim(), true)}>
              Find
            </button>
          </div>
          <p className="footer-note">
            Or use the <Link href="/admin/checkin">search-based check-in</Link> page instead.
          </p>
        </>
      )}

      {foundTeam && (
        <div className="card" style={{ maxWidth: 420 }}>
          {message && <div className="success-box">{message}</div>}
          {lookupError && <div className="error-box">{lookupError}</div>}

          <div className="label">Team Found</div>
          <h2 style={{ marginTop: 0 }}>{foundTeam.team_name}</h2>
          <div className="value">Leader: {foundTeam.leader_name}</div>
          <div className="value">Team ID: {foundTeam.team_id}</div>

          {foundTeam.checked_in ? (
            <span className="badge badge-success">✓ Checked In</span>
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-primary" disabled={busy} onClick={confirmCheckin}>
                {busy ? "Checking in…" : "Confirm Check-In"}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setFoundTeam(null);
                  setManualId("");
                }}
              >
                Cancel
              </button>
            </div>
          )}

          {foundTeam.checked_in && (
            <div style={{ marginTop: 10 }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setFoundTeam(null);
                  setManualId("");
                  setMessage(null);
                }}
              >
                Scan Next Team
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
