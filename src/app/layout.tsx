import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "BAG'Oliya — Handwoven Filipino Artisanal Bags",
  description:
    "Discover handwoven abaca, rattan, and pandan bags crafted by Filipino regional artisan studios.",
  icons: {
    icon: "/assets/images/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              <img
                src="/assets/images/brand-mark.svg"
                alt="BAG'Oliya"
                width={28}
                height={28}
              />
              <span>BAG&apos;Oliya</span>
            </Link>

            <nav className="nav-links">
              <Link href="/catalog">Catalog</Link>
              <Link href="/cart">Bag</Link>
              <Link href="/orders">Orders</Link>
              <Link href="/seller">Studio</Link>
              <Link href="/login" className="btn btn-outline">
                Sign in
              </Link>
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 24 }}>
            <div>
              <strong style={{ fontSize: "1.15rem" }}>BAG&apos;Oliya</strong>
              <p style={{ color: "#bdb0a2", maxWidth: 380, marginTop: 8 }}>
                Handwoven Filipino artisanal bags connecting regional weavers
                directly with mindful buyers.
              </p>
            </div>
            <div style={{ display: "flex", gap: 24, alignItems: "center", color: "#d6c8b8" }}>
              <Link href="/catalog">Shop Catalog</Link>
              <Link href="/orders">My Orders</Link>
              <Link href="/login">Account</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
