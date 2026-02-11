import type { Metadata } from "next";
import { getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Aces in Action",
};

export default async function AcesInActionPage() {
  const testimonials = await getTestimonials();

  return (
    <>
      {/* Header */}
      <section className="px-4 py-12 text-center sm:py-16">
        <h1 className="font-heading text-3xl font-bold uppercase tracking-wide text-brand-black sm:text-4xl md:text-5xl">
          Aces in Action
        </h1>
        <p className="mt-4 text-lg text-brand-gray-500">
          Stories from our players and families
        </p>
      </section>

      {/* Testimonials */}
      {testimonials.map((t, i) => (
        <section
          key={t.slug}
          className={i % 2 === 1 ? "bg-brand-gray-100" : "bg-white"}
        >
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <h2 className="font-heading text-2xl font-bold text-brand-black">
              {t.title}
            </h2>
            <p className="mt-2 text-sm text-brand-gray-500">
              &mdash; {t.author}, {t.role}, {t.team}
            </p>
            <div
              className="prose mt-6 max-w-none leading-relaxed text-brand-black"
              dangerouslySetInnerHTML={{ __html: t.content }}
            />
          </div>
        </section>
      ))}
    </>
  );
}
