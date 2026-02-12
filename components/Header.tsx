"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { socialLinks, navLinks, aboutChildren } from "@/lib/navigation";

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close mobile menu on route change (React-recommended render-time pattern)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  const isAboutSection = pathname.startsWith("/about");

  const openAbout = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setAboutOpen(true);
  }, []);

  const closeAbout = useCallback(() => {
    hideTimer.current = setTimeout(() => setAboutOpen(false), 150);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-brand-black text-white transition-shadow duration-200 ${
        scrolled ? "shadow-lg shadow-black/30" : ""
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 lg:px-8">
        {/* Logo + social */}
        <div className="flex items-center gap-4">
          <Link href="/" className="shrink-0">
            <Image
              src="/logos/a-logo.png"
              alt="Tripletown Aces"
              width={48}
              height={48}
              className="h-14 w-auto"
            />
          </Link>
          <div className="hidden items-center gap-3.5 md:flex">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} (opens in new tab)`}
                className="text-white/40 transition-colors duration-150 hover:text-brand-red"
              >
                <link.icon className="size-5" />
              </a>
            ))}
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {navLinks.map((link) =>
            link.label === "About" ? (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={openAbout}
                onMouseLeave={closeAbout}
              >
                <Link
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-heading text-base font-semibold uppercase tracking-wide transition-colors duration-150 hover:bg-white/8 hover:text-brand-red ${
                    isAboutSection ? "text-brand-red" : "text-white/90"
                  }`}
                >
                  {link.label}
                  <svg
                    className={`size-3.5 transition-transform duration-150 ${aboutOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </Link>

                {/* Floating dropdown */}
                {aboutOpen && (
                  <div
                    className="absolute left-0 top-full z-50 mt-1 min-w-44 rounded-md border border-white/10 bg-brand-black py-1 shadow-xl shadow-black/40"
                    onMouseEnter={openAbout}
                    onMouseLeave={closeAbout}
                  >
                    {aboutChildren.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide transition-colors duration-100 hover:bg-white/8 hover:text-brand-red ${
                          pathname === child.href
                            ? "text-brand-red"
                            : "text-white/70"
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-3.5 py-2 font-heading text-base font-semibold uppercase tracking-wide transition-colors duration-150 hover:bg-white/8 hover:text-brand-red ${
                  pathname === link.href ? "text-brand-red" : "text-white/90"
                }`}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="rounded p-1.5 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          <svg
            className="size-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-brand-black px-4 pb-4 md:hidden">
          {navLinks.map((link) =>
            link.label === "About" ? (
              <div key={link.label}>
                <button
                  onClick={() => setMobileAboutOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between py-3 font-heading text-base font-semibold uppercase tracking-wide transition-colors duration-150 hover:text-brand-red"
                >
                  {link.label}
                  <svg
                    className={`size-3.5 transition-transform duration-150 ${mobileAboutOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mobileAboutOpen && (
                  <div className="border-l-2 border-brand-red/30 pl-4">
                    {aboutChildren.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block py-2 font-heading text-sm font-semibold uppercase tracking-wide transition-colors duration-150 hover:text-brand-red ${
                          pathname === child.href ? "text-brand-red" : "text-white/70"
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={`block py-3 font-heading text-base font-semibold uppercase tracking-wide transition-colors duration-150 hover:text-brand-red ${
                  pathname === link.href ? "text-brand-red" : ""
                }`}
              >
                {link.label}
              </Link>
            )
          )}

          {/* Mobile social icons */}
          <div className="mt-3 flex gap-4 border-t border-white/10 pt-3">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} (opens in new tab)`}
                className="text-white/40 transition-colors duration-150 hover:text-brand-red"
              >
                <link.icon className="size-5" />
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
