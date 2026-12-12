import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "BAG'Oliya — Handwoven Filipino Artisanal Bags",
    template: "%s | BAG'Oliya",
  },
  description: "Discover handwoven abaca, rattan, and pandan bags crafted by Filipino regional artisan studios. Direct from makers to you.",
  keywords: ["handwoven bags", "Filipino artisans", "abaca", "rattan", "pandan", "buri", "solihiya", "marketplace"],
  authors: [{ name: "BAG'Oliya" }],
  creator: "BAG'Oliya",
  publisher: "BAG'Oliya",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://bagoliya.vercel.app",
    siteName: "BAG'Oliya",
    title: "BAG'Oliya — Handwoven Filipino Artisanal Bags",
    description: "Discover handwoven abaca, rattan, and pandan bags crafted by Filipino regional artisan studios.",
    images: [
      {
        url: "/assets/images/hero-bags.webp",
        width: 1200,
        height: 630,
        alt: "Handwoven Filipino bags",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BAG'Oliya — Handwoven Filipino Artisanal Bags",
    description: "Discover handwoven abaca, rattan, and pandan bags crafted by Filipino regional artisan studios.",
    images: ["/assets/images/hero-bags.webp"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.paymongo.com" />
      </head>
      <body>
        <ThemeProvider>
          <Header />
          <main id="main-content">{children}</main>
          <footer className="site-footer" role="contentinfo">
            <div className="container footer-inner">
              <div className="footer-brand">
                <Link href="/" className="brand" aria-label="BAG'Oliya Home">
                  <img src="/assets/images/brand-mark.svg" alt="" width={28} height={28} />
                  <span>BAG<span className="brand-apostrophe">'</span>Oliya</span>
                </Link>
                <p>
                  Handwoven Filipino artisanal bags connecting regional weavers
                  directly with mindful buyers. Rooted in tradition, made for your everyday.
                </p>
              </div>
              <nav className="footer-links" aria-label="Footer navigation">
                <div>
                  <h2>Shop</h2>
                  <Link href="/catalog">All Bags</Link>
                  <Link href="/catalog?category=Casual">Casual</Link>
                  <Link href="/catalog?category=Premium">Premium</Link>
                  <Link href="/catalog?category=Deluxe">Deluxe</Link>
                  <Link href="/makers">Artisan Studios</Link>
                </div>
                <div>
                  <h2>Support</h2>
                  <Link href="/faq">FAQ</Link>
                  <Link href="/shipping">Shipping & Delivery</Link>
                  <Link href="/returns">Returns & Exchanges</Link>
                  <Link href="/contact">Contact Us</Link>
                </div>
                <div>
                  <h2>Company</h2>
                  <Link href="/our-story">Our Story</Link>
                  <Link href="/sustainability">Sustainability</Link>
                  <Link href="/careers">Careers</Link>
                  <Link href="/press">Press</Link>
                </div>
              </nav>
            </div>
            <div className="footer-bottom container">
              <p>© {new Date().getFullYear()} BAG'Oliya. All rights reserved.</p>
              <div style={{ display: "flex", gap: 24 }}>
                <Link href="/privacy">Privacy Policy</Link>
                <Link href="/terms">Terms of Service</Link>
                <Link href="/accessibility">Accessibility</Link>
              </div>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}