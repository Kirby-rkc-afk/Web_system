"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/catalog", label: "Shop" },
    { href: "/makers", label: "Makers" },
    { href: "/our-story", label: "Our Story" },
  ];

  return (
    <>
      {/* Announcement Bar - PHP exact */}
      <div className="announcement" role="status" aria-live="polite">
        <span>Rooted in tradition. Made for your everyday.</span>
        <span className="announcement-note">A celebration of Filipino craft <span aria-hidden="true">✦</span></span>
      </div>

      <header className="site-header" role="banner">
        <div className="container header-main">
          <div className="header-brand-group">
            <Link href="/" className="brand" aria-label="BAG'Oliya Home">
              <img src="/assets/images/brand-mark.svg" alt="" width={35} height={40} />
              <span>BAG<span className="brand-apostrophe">\'</span>Oliya<small>CARRY A LITTLE HERITAGE</small></span>
            </Link>
          </div>

          <nav id="primary-nav" className="primary-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "nav-active" : ""}
                data-nav-page={item.href === "/" ? "home" : item.href.replace("/", "")}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link href="/cart" className="icon-button cart-trigger" id="cart-open" aria-label="Open shopping bag">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 7h14l1 14H4L5 7Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M8 8V6a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span className="count-badge" data-cart-count hidden>0</span>
            </Link>

            <Link href="/wishlist" className="icon-button" id="saved-toggle" aria-label="My wishlist">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              <span className="count-badge saved-count" data-saved-count hidden>0</span>
            </Link>

            <Link href="/login" className="icon-button header-account" id="account-open" aria-label="Sign in">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>

            <button
              className="menu-toggle icon-button"
              id="mobile-menu-toggle"
              aria-label="Toggle navigation"
              aria-controls="primary-nav"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                {mobileMenuOpen ? (
                  <path d="M6 6l12 12M6 18l12-12" stroke="currentColor" strokeWidth="1.5" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.5" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Search Row - PHP exact */}
        <div className="header-search-row container">
          <form id="search-form" className="header-search" action="/catalog" method="get" role="search">
            <label className="visually-hidden" htmlFor="catalog-search">Search bags</label>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input
              id="catalog-search"
              name="q"
              type="search"
              placeholder="Search bags, materials, or makers…"
              autoComplete="off"
            />
            <button className="search-submit" type="submit" aria-label="Search catalog">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </button>
          </form>
          <span className="header-search-note">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 3S3 1 3 13a7 7 0 0 0 14 0c0-4 3-10 3-10Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M3 21l12-13" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Thoughtfully chosen. Locally inspired.
          </span>
        </div>
      </header>

      {/* Mobile Bottom Nav - PHP exact (5 items) */}
      <nav className="mobile-bottom-nav" id="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link href="/" className="mobile-nav-item" data-bottom-page="home">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Home</span>
        </Link>
        <Link href="/catalog" className="mobile-nav-item" data-bottom-page="catalog">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 7h14l1 14H4L5 7Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M8 8V6a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Shop</span>
        </Link>
        <Link href="/makers" className="mobile-nav-item" data-bottom-page="makers">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 14l4-1 4 2 5-4c3-2 5 0 3 2l-7 7H7l-3-6Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M4 13v8H1v-8h3ZM12 10s-5-3-5-6c0-3 4-3 5 0 1-3 5-3 5 0 0 3-5 6-5 6Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          <span>Makers</span>
        </Link>
        <Link href="/our-story" className="mobile-nav-item" data-bottom-page="story">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 3S3 1 3 13a7 7 0 0 0 14 0c0-4 3-10 3-10Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M3 21l12-13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Our Story</span>
        </Link>
        <Link href="/login" className="mobile-nav-item" id="mobile-bottom-account" data-bottom-page="account">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
}