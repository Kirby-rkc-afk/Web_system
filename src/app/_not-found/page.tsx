import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container">
      <div className="card">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>Sorry, we couldn&apos;t find the page you&apos;re looking for.</p>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#4a2f23", color: "white", padding: "14px 28px", borderRadius: "999px", fontWeight: 500, textDecoration: "none", fontSize: 12 }}>
          Go Home
        </Link>
      </div>
    </div>
  );
}