import type { Metadata } from "next";
import { getMarkdownPage } from "@/lib/content";

export const metadata: Metadata = {
  title: "The High Ace",
};

export default async function HighAcePage() {
  const { content } = await getMarkdownPage("high-ace");

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-2 font-heading text-3xl font-bold uppercase tracking-tight sm:text-4xl">
        The High Ace
      </h1>
      <p className="mb-8 text-sm text-brand-gray-500">
        By Kevin M. Lawrence, 2014
      </p>
      <div
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </section>
  );
}
