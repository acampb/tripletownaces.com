import Image from "next/image";
import Link from "next/link";
import { socialLinks, navLinks } from "@/lib/navigation";

export default function Footer() {
  return (
    <footer className="bg-brand-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Main footer content */}
        <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-2 md:text-left">
          {/* Left column: Logo, tagline, social */}
          <div className="flex flex-col items-center gap-4 md:items-start">
            <Link href="/">
              <Image
                src="/logos/bird-logo.png"
                alt="Tripletown Aces"
                width={48}
                height={48}
                className="h-12 w-auto"
              />
            </Link>

            <p className="font-heading text-sm font-semibold uppercase tracking-wide text-brand-gray-500">
              Have the Courage to
              <br />
              Compete with Character
            </p>

            <div className="flex gap-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label} (opens in new tab)`}
                  className="text-brand-gray-500 transition-colors duration-150 hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <link.icon className="size-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Right column: Quick Links */}
          <div className="flex flex-col items-center gap-3 md:items-end">
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-white">
              Quick Links
            </h3>
            <nav className="flex flex-col items-center gap-2 md:items-end">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-brand-gray-500 transition-colors duration-150 hover:text-brand-red"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 border-t border-white/10 pt-6 text-center">
          <p className="text-xs text-brand-gray-500">
            &copy; 2025 Tripletown Aces. All rights reserved.
          </p>
          <p className="mt-1 text-xs text-brand-gray-500">
            Serving youth baseball in Central Pennsylvania
          </p>
        </div>
      </div>
    </footer>
  );
}
