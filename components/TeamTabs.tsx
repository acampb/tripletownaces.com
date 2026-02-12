"use client";

import { useSearchParams, useRouter } from "next/navigation";
import type { Team } from "@/lib/types";
import TeamRoster from "./TeamRoster";
import TeamSchedule from "./TeamSchedule";

export default function TeamTabs({ teams }: { teams: Team[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const teamParam = searchParams.get("team");
  const activeTeam = teams.find((t) => t.id === teamParam) ?? teams[0];

  function selectTeam(teamId: string) {
    router.push(`/teams?team=${teamId}`, { scroll: false });
  }

  return (
    <div>
      {/* Team pills */}
      <div className="flex flex-wrap gap-2">
        {teams.map((team) => (
          <button
            key={team.id}
            onClick={() => selectTeam(team.id)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
              team.id === activeTeam?.id
                ? "bg-brand-red text-white"
                : "border border-brand-gray-200 text-brand-gray-500 hover:border-brand-red hover:text-brand-red"
            }`}
          >
            {team.name}
          </button>
        ))}
      </div>

      {/* Active team content */}
      {activeTeam && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section>
            <h3 className="mb-4 font-heading text-xl font-bold uppercase">
              Roster &mdash; Coach {activeTeam.coach}
            </h3>
            <TeamRoster players={activeTeam.players} />
          </section>
          <section>
            <h3 className="mb-4 font-heading text-xl font-bold uppercase">
              Schedule
            </h3>
            <TeamSchedule schedule={activeTeam.schedule} />
          </section>
        </div>
      )}
    </div>
  );
}
