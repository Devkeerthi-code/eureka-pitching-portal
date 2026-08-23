import Image from "next/image";

/**
 * Header branding: the E-Cell RVCE logo (host) and the E-Cell IIT Bombay
 * "National Entrepreneurship Challenge 2026" (NEC) logo — the two official
 * assets supplied for this event. Both files were trimmed from their
 * original white background to transparent and cropped to their content
 * bounding box (no redrawing, recolouring, or distortion) so they sit
 * cleanly on the light page background per UI.md.
 */
export function BrandLogos({ compact = false }: { compact?: boolean }) {
  const size = compact ? 28 : 36;

  return (
    <div className="brand-logos">
      <Image
        src="/logos/ecell-rvce-logo.png"
        alt="Entrepreneurship Cell, R.V. College of Engineering"
        width={140}
        height={size}
        style={{ height: size, width: "auto" }}
        priority
      />
      <Image
        src="/logos/nec-logo.png"
        alt="E-Cell IIT Bombay — National Entrepreneurship Challenge 2026"
        width={140}
        height={size}
        style={{ height: size, width: "auto" }}
        priority
      />
    </div>
  );
}
