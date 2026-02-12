import type { Metadata } from "next";
import { getMarkdownPage } from "@/lib/content";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "The High Ace",
};

export default async function HighAcePage() {
  const { content } = await getMarkdownPage("high-ace");

  return (
    <>
      <PageHero title="The High Ace" subtitle="By Kevin M. Lawrence, 2014" />

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </section>
    </>
  );
}
