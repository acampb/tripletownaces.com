import type { Metadata } from "next";
import { Suspense } from "react";
import { getTeams } from "@/lib/content";
import TeamTabs from "@/components/TeamTabs";
import type { Team } from "@/lib/types";

export const metadata: Metadata = {
  title: "2025 Teams",
};

const bracketConfig = [
  { label: "9U-12U", ageGroups: ["9U", "10U", "11U", "12U"] },
  { label: "13U-15U", ageGroups: ["13U", "14U", "15U"] },
  { label: "16U-18U", ageGroups: ["16U", "17U", "18U"] },
];

export default async function TeamsPage() {
  const teams = getTeams();

  const brackets = bracketConfig.map((config) => ({
    label: config.label,
    teams: teams.filter((t: Team) => config.ageGroups.includes(t.ageGroup)),
  }));

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-bold uppercase sm:text-4xl">
        2025 Teams
      </h1>
      <Suspense fallback={<div className="text-brand-gray-500">Loading...</div>}>
        <TeamTabs brackets={brackets} />
      </Suspense>
    </section>
  );
}
