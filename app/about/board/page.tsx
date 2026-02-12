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
              className="rounded-lg border border-brand-gray-200 border-l-4 border-l-brand-red p-6 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="font-heading text-lg font-bold">{member.name}</p>
              <p className="mt-1 text-sm text-brand-gray-500">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
