import type { Player } from "@/lib/types";

export default function TeamRoster({ players }: { players: Player[] }) {
  if (players.length === 0) {
    return (
      <p className="italic text-brand-gray-500">Roster coming soon</p>
    );
  }

  return (
    <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-brand-gray-200 font-heading text-xs uppercase tracking-wide text-brand-gray-500">
          <th className="py-2 pr-4 w-16">#</th>
          <th className="py-2">Player Name</th>
        </tr>
      </thead>
      <tbody>
        {players.map((player, i) => (
          <tr
            key={`${player.number}-${player.name}`}
            className={i % 2 === 0 ? "bg-brand-gray-100" : ""}
          >
            <td className="py-2 pr-4 pl-2 font-heading font-semibold">
              {player.number ?? "—"}
            </td>
            <td className="py-2">{player.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
