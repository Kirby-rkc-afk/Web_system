"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import { useState, useEffect } from "react";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isCustomerPage = pathname.startsWith("/cart") || pathname.startsWith("/orders") || pathname.startsWith("/wishlist") || pathname.startsWith("/profile");
  const isProductPage = pathname.startsWith("/product");

  const navItems = [
    { href: "/catalog", label: "Catalog" },
    { href: "/makers", label: "Makers" },
    { href: "/our-story", label: "Our Story" },
  ];

  return (
    <>
      <header className="site-header" role="banner">
        <div className="container header-main">
          <Link href="/" className="brand" aria-label="BAG'Oliya Home">
            <img src="/assets/images/brand-mark.svg" alt="" width={28} height={28} />
            <span>BAG<span className="brand-apostrophe">'</span>Oliya</span>
            <small>HANDWOVEN PHILIPPINES</small>
          </Link>

          <nav className="primary-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "nav-active" : ""}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <div className="header-search-row" style={{ display: "none" }}>
              <div className="header-search" role="search">
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <input type="search" placeholder="Search bags, makers..." aria-label="Search" />
                <kbd>/</kbd>
              </div>
            </div>

            <div className="header-notif-wrap">
              <button
                className="icon-button header-notifications"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen(!notifOpen)}
              >
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span className="count-badge" hidden>0</span>
              </button>

              <div className="workspace-notif-dropdown" hidden={!notifOpen} role="menu">
                <div className="workspace-notif-dropdown-header">
                  <h3>Notifications</h3>
                  <button className="workspace-notif-mark-btn">Mark all read</button>
                </div>
                <ul className="workspace-notif-dropdown-list" role="list">
                  <li className="workspace-notif-dropdown-empty">No new notifications</li>
                </ul>
                <div className="workspace-notif-dropdown-footer">
                  <Link href="/notifications">View all</Link>
                </div>
              </div>
            </div>

            <Link href="/cart" className="icon-button" aria-label="Shopping bag">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="9" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <circle cx="20" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span className="count-badge" hidden>0</span>
            </Link>

            <Link href="/wishlist" className="icon-button" aria-label="Wishlist">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              <span className="saved-count" hidden>0</span>
            </Link>

            <button
              className="theme-switch"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              <input type="checkbox" checked={theme === "dark"} readOnly />
              <span className="theme-switch-track" aria-hidden="true" />
            </button>

            <Link href="/login" className="icon-button header-avatar" aria-label="Account">
              <span>U</span>
            </Link>

            <button
              className="menu-toggle icon-button"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ display: "none" }}
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                {mobileMenuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="1.5" />
                )}
              </svg>
            </button>
          </div>
        </div>

        <div className="header-search-row">
          <div className="header-search" role="search">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input type="search" placeholder="Search bags, makers, materials..." aria-label="Search" />
            <kbd>/</kbd>
            <p className="header-search-note">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              Press <kbd>/</kbd> to focus
            </p>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link href="/" className="mobile-nav-item nav-active" aria-current="page">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Home</span>
        </Link>
        <Link href="/catalog" className="mobile-nav-item">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Shop</span>
        </Link>
        <Link href="/cart" className="mobile-nav-item">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <circle cx="20" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Bag</span>
        </Link>
        <Link href="/orders" className="mobile-nav-item">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12V7H5v5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M7 19h10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 7v12M15 7v12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Orders</span>
        </Link>
        <Link href="/login" className="mobile-nav-item">
          <div className="mobile-avatar-icon">U</div>
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
}