import Link from "next/link";
import { BrandLogos } from "@/components/Logos";

export function SiteHeader({
  right
}: {
  right?: React.ReactNode;
}) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" style={{ textDecoration: "none" }}>
          <BrandLogos compact />
        </Link>
        <div className="header-actions">{right}</div>
      </div>
    </header>
  );
}
