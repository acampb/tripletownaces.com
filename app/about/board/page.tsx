import type { Metadata } from "next";
import { getBoard } from "@/lib/content";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Board of Directors",
};

export default function BoardPage() {
  const members = getBoard();

  return (
    <>
      <PageHero title="Board of Directors" />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <div
              key={member.name}
              className="border border-brand-gray-200 bg-white px-6 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-black/20 hover:shadow-lg"
            >
              <div className="flex items-center gap-3">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rotate-45 bg-brand-red"
                  aria-hidden="true"
                />
                <p className="font-heading text-lg font-bold uppercase tracking-wide text-brand-black">
                  {member.name}
                </p>
              </div>
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.15em] text-brand-gray-500">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
