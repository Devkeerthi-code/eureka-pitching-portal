import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/teams", label: "Teams" },
  { href: "/admin/checkin", label: "Check-In" },
  { href: "/admin/scan", label: "Scan QR" },
  { href: "/admin/results", label: "Results" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/import", label: "Import CSV" }
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "organiser") redirect("/dashboard");

  return (
    <>
      <SiteHeader
        right={
          <>
            <span className="hide-mobile badge">Organiser</span>
            <SignOutButton />
          </>
        }
      />
      <div className="container">
        <nav
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            borderBottom: "1px solid var(--color-border)",
            paddingBottom: 10,
            marginTop: 16
          }}
        >
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="btn btn-secondary" style={{ padding: "6px 12px" }}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <main className="container">{children}</main>
    </>
  );
}
