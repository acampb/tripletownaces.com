"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/about/history", label: "History" },
  { href: "/about/board", label: "Board of Directors" },
  { href: "/about/high-ace", label: "The High Ace" },
  { href: "/about/news", label: "In the News" },
];

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div>
      <nav className="border-b border-brand-gray-200 bg-brand-gray-100">
        <div className="mx-auto flex max-w-5xl gap-6 overflow-x-auto px-4 py-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap font-heading text-sm font-semibold uppercase tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
                pathname === link.href
                  ? "border-b-2 border-brand-red text-brand-red"
                  : "text-brand-gray-500 hover:text-brand-black"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
      {children}
    </div>
  );
}
