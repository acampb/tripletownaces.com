import type { Metadata } from "next";
import { getNews } from "@/lib/content";

export const metadata: Metadata = {
  title: "In the News",
};

export default function NewsPage() {
  const articles = getNews();

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="mb-8 font-heading text-3xl font-bold uppercase tracking-tight sm:text-4xl">
        In the News
      </h1>
      <div className="flex flex-col gap-4">
        {articles.map((article) => (
          <a
            key={article.url}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between rounded-lg border border-brand-gray-200 p-6 transition-colors duration-150 hover:border-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <div>
              <p className="font-heading text-lg font-bold group-hover:text-brand-red">
                {article.title}
              </p>
              <p className="mt-1 text-sm text-brand-gray-500">
                {article.source} &middot;{" "}
                {new Date(article.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <svg
              className="h-5 w-5 shrink-0 text-brand-gray-500 transition-colors group-hover:text-brand-red"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ))}
      </div>
    </section>
  );
}
