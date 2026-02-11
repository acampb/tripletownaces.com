import Image from "next/image";
import Link from "next/link";
import { getSiteConfig, getTestimonials } from "@/lib/content";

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

export default async function Home() {
  const site = getSiteConfig();
  const testimonials = await getTestimonials();
  const featured = testimonials[0];

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-red px-4 py-16 text-center text-white sm:py-20">
        <div className="mx-auto max-w-3xl">
          <Image
            src="/logos/bird-logo.png"
            alt="Tripletown Aces bird logo"
            width={180}
            height={180}
            className="mx-auto"
            priority
          />
          <h1 className="mt-6 font-heading text-3xl font-bold uppercase tracking-wide sm:text-5xl md:text-6xl">
            Tripletown Aces
          </h1>
          <p className="mt-4 text-xl font-light md:text-2xl">
            {site.tagline}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-2xl border-l-4 border-brand-red pl-6">
          <p className="text-lg leading-relaxed text-brand-gray-500 md:text-xl">
            {site.mission}
          </p>
        </div>
      </section>

      {/* Featured Testimonial */}
      {featured && (
        <section className="bg-brand-gray-100 px-4 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <blockquote className="text-xl italic leading-relaxed text-brand-black md:text-2xl">
              &ldquo;{featured.content.replace(/<\/?p>/g, "").trim()}&rdquo;
            </blockquote>
            <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-wider text-brand-gray-500">
              {featured.author}
              {featured.role && <> &middot; {featured.role}</>}
              {featured.team && <> &middot; {featured.team}</>}
            </p>
          </div>
        </section>
      )}

      {/* Quick Links */}
      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-lg border border-brand-gray-200 p-6 shadow-sm transition-shadow duration-150 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <h3 className="font-heading text-xl font-bold text-brand-black group-hover:text-brand-red">
                {link.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-gray-500">
                {link.description}
              </p>
              <span className="mt-4 inline-block text-sm font-semibold text-brand-red transition-transform group-hover:translate-x-1">
                Learn more &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
