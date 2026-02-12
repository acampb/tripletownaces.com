import type { Metadata } from "next";
import { getMarkdownPage } from "@/lib/content";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Our History",
};

export default async function HistoryPage() {
  const { content } = await getMarkdownPage("history");

  return (
    <>
      <PageHero title="Our History" />

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </section>
    </>
  );
}
