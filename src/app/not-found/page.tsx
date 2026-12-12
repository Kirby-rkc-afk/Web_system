import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "56px 20px", maxWidth: 460, textAlign: "center" }}>
      <div className="card" style={{ padding: 40 }}>
        <h1 style={{ margin: "0 0 16px", fontSize: "3rem" }}>404</h1>
        <h2 style={{ margin: "0 0 16px", fontSize: "1.7rem" }}>Page Not Found</h2>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>
          Sorry, we couldn&apos;t find the page you&apos;re looking for.
        </p>
        <Link href="/" className="button button-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
}