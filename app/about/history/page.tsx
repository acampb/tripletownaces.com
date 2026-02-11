import type { Metadata } from "next";
import { getMarkdownPage } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our History",
};

export default async function HistoryPage() {
  const { content } = await getMarkdownPage("history");

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-8 font-heading text-3xl font-bold uppercase tracking-tight sm:text-4xl">
        Our History
      </h1>
      <div
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </section>
  );
}
