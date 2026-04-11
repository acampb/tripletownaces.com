import Image from "next/image";
import Link from "next/link";
import ImageCarousel from "@/components/ImageCarousel";
import { getSiteConfig } from "@/lib/content";

const quickLinks = [
  {
    title: "Our History",
    description: "Learn how the Tripletown Aces grew from a single team into a thriving youth baseball and softball organization.",
    href: "/about/history",
  },
  {
    title: "Teams",
    description: "Meet our coaches and players across all age groups competing throughout the region.",
    href: "/teams",
  },
  {
    title: "Aces in Action",
    description: "Hear from the players, parents, and coaches who make the Aces community special.",
    href: "/aces-in-action",
  },
];

export default function Home() {
  const site = getSiteConfig();

  return (
    <>
      {/* Hero — photo-backed */}
      <section className="relative overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0">
          <Image
            src="/images/all-aces.png"
            alt="Tripletown Aces community"
            fill
            className="object-cover object-top"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-black/70 via-brand-red/80 to-brand-black/90" />
        </div>

        {/* Content */}
        <div className="relative px-4 py-16 text-center text-white sm:py-24 md:py-28">
          <h1 className="font-heading text-4xl font-bold uppercase tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Tripletown Aces
          </h1>

          {/* Elevated tagline */}
          <div className="mx-auto mt-5 flex max-w-2xl items-center justify-center gap-4 sm:mt-8">
            <span
              className="hidden h-px flex-1 bg-white/40 sm:block"
              aria-hidden="true"
            />
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.2em] sm:text-base md:text-lg">
              {site.tagline}
            </p>
            <span
              className="hidden h-px flex-1 bg-white/40 sm:block"
              aria-hidden="true"
            />
          </div>

          {/* Stats */}
          <div className="mx-auto mt-10 flex max-w-sm justify-center gap-8 sm:mt-14 sm:max-w-md sm:gap-16">
            <div>
              <div className="font-heading text-3xl font-bold sm:text-4xl">
                {site.stats.teams}
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-widest opacity-70">
                Teams
              </div>
            </div>
            <div>
              <div className="font-heading text-3xl font-bold sm:text-4xl">
                {site.stats.families}
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-widest opacity-70">
                Families
              </div>
            </div>
            <div>
              <div className="font-heading text-3xl font-bold sm:text-4xl">
                {site.stats.founded}
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-widest opacity-70">
                Founded
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission — editorial pull-quote on dark background */}
      <section className="relative overflow-hidden bg-brand-black px-4 py-16 sm:py-24">
        {/* Bird logo watermark */}
        <Image
          src="/logos/bird-logo.png"
          alt=""
          width={480}
          height={280}
          className="pointer-events-none absolute right-[-40px] top-1/2 -translate-y-1/2 opacity-[0.03]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-3xl text-center">
          {/* Label */}
          <h2 className="font-heading text-2xl font-bold uppercase tracking-[0.2em] text-brand-red sm:text-3xl">
            Our Mission
          </h2>

          {/* Mission text — verbatim */}
          <p className="mt-6 font-serif text-lg leading-relaxed text-white/85 sm:text-xl md:text-2xl md:leading-relaxed">
            {site.mission}
          </p>
        </div>
      </section>

      {/* Photo Carousel */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <ImageCarousel />
        </div>
      </section>

      {/* Quick Links */}
      <section className="bg-brand-cream px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group border border-brand-gray-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-black/20 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <div className="flex items-center gap-3">
                <span
                  className="inline-block h-3 w-3 shrink-0 rotate-45 bg-brand-red"
                  aria-hidden="true"
                />
                <h3 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-black">
                  {link.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-brand-gray-500">
                {link.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-[0.15em] text-brand-gray-500 transition-colors group-hover:text-brand-black">
                Explore
                <svg
                  className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 2.5L8.5 6L4.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="square"
                  />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
