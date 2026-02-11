"use client";

import { useSearchParams, useRouter } from "next/navigation";
import type { Team } from "@/lib/types";
import TeamRoster from "./TeamRoster";
import TeamSchedule from "./TeamSchedule";

interface BracketGroup {
  label: string;
  teams: Team[];
}

export default function TeamTabs({ brackets }: { brackets: BracketGroup[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const teamParam = searchParams.get("team");

  // Find which bracket and team is active
  let activeBracketIndex = 0;
  let activeTeamId = brackets[0]?.teams[0]?.id ?? "";

  if (teamParam) {
    for (let i = 0; i < brackets.length; i++) {
      const found = brackets[i].teams.find((t) => t.id === teamParam);
      if (found) {
        activeBracketIndex = i;
        activeTeamId = found.id;
        break;
      }
    }
  }

  const activeBracket = brackets[activeBracketIndex];
  const activeTeam = activeBracket?.teams.find((t) => t.id === activeTeamId) ?? activeBracket?.teams[0];

  function selectTeam(teamId: string) {
    router.push(`/teams?team=${teamId}`, { scroll: false });
  }

  function selectBracket(index: number) {
    const firstTeam = brackets[index]?.teams[0];
    if (firstTeam) {
      selectTeam(firstTeam.id);
    }
  }

  return (
    <div>
      {/* Age bracket tabs */}
      <div className="flex gap-6 overflow-x-auto border-b border-brand-gray-200">
        {brackets.map((bracket, i) => (
          <button
            key={bracket.label}
            onClick={() => selectBracket(i)}
            className={`shrink-0 cursor-pointer whitespace-nowrap pb-3 font-heading text-lg font-bold uppercase tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
              i === activeBracketIndex
                ? "border-b-3 border-brand-red text-brand-red"
                : "text-brand-gray-500 hover:text-foreground"
            }`}
          >
            {bracket.label}
          </button>
        ))}
      </div>

      {/* Team pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {activeBracket?.teams.map((team) => (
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
