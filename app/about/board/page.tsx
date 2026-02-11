import type { Metadata } from "next";
import { getBoard } from "@/lib/content";

export const metadata: Metadata = {
  title: "Board of Directors",
};

export default function BoardPage() {
  const members = getBoard();

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-8 font-heading text-3xl font-bold uppercase tracking-tight sm:text-4xl">
        Board of Directors
      </h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <div
            key={member.name}
            className="rounded-lg border border-brand-gray-200 p-6"
          >
            <p className="font-heading text-lg font-bold">{member.name}</p>
            <p className="mt-1 text-sm text-brand-gray-500">{member.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
