import type { Metadata } from "next";
import { Suspense } from "react";
import { getTeams } from "@/lib/content";
import TeamTabs from "@/components/TeamTabs";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "2025 Teams",
};

export default async function TeamsPage() {
  const teams = getTeams();

  return (
    <>
      <PageHero title="2025 Teams" />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Suspense fallback={<div className="text-brand-gray-500">Loading...</div>}>
          <TeamTabs teams={teams} />
        </Suspense>
      </section>
    </>
  );
}
