import type { Metadata } from "next";
import { getTestimonials } from "@/lib/content";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Aces in Action",
};

export default async function AcesInActionPage() {
  const testimonials = await getTestimonials();

  return (
    <>
      <PageHero title="Aces in Action" subtitle="Stories from our players and families" />

      {testimonials.map((t, i) => (
        <section
          key={t.slug}
          className={i % 2 === 1 ? "bg-brand-gray-100" : "bg-white"}
        >
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <div className="relative">
              {/* Decorative quote */}
              <span className="absolute -top-6 -left-2 font-serif text-6xl leading-none text-brand-sand select-none" aria-hidden="true">
                &ldquo;
              </span>
              <h2 className="font-heading text-2xl font-bold text-brand-black">
                {t.title}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-brand-gray-500">
                <span className="inline-block h-0.5 w-4 bg-brand-red" aria-hidden="true" />
                {t.author}, {t.role}, {t.team}
              </p>
              <div
                className="prose mt-6 max-w-none font-serif leading-relaxed text-brand-black"
                dangerouslySetInnerHTML={{ __html: t.content }}
              />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
