import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eureka! Pitching",
  description: "Eureka! Pitching — 24 August 2026, RVCE CS CRB 303"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
