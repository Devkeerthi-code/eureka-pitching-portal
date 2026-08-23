"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * Renders a QR code that encodes ONLY the team's business Team ID
 * (e.g. "EUREKA26-T004") — never email, phone, or any other team data.
 */
export function TeamQr({ teamId }: { teamId: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(teamId, { margin: 1, width: 400 }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [teamId]);

  return (
    <div className="qr-box">
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dataUrl} alt={`QR code for team ${teamId}`} />
      ) : (
        <div className="state-message">Generating QR…</div>
      )}
      <div className="label">Team ID</div>
      <div className="value" style={{ marginBottom: 0 }}>
        {teamId}
      </div>
    </div>
  );
}
