import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container">
        <h1 className="page-title">Not Found</h1>
        <p>That page doesn&rsquo;t exist.</p>
        <Link href="/" className="btn btn-secondary">
          Back to home
        </Link>
      </main>
    </>
  );
}
