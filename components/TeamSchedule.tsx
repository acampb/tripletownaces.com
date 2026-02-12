import type { ScheduleEntry } from "@/lib/types";

function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T00:00:00");

  const startMonth = start.toLocaleString("en-US", { month: "short" });
  const startDay = start.getDate();
  const endMonth = end.toLocaleString("en-US", { month: "short" });
  const endDay = end.getDate();

  if (startDate === endDate) {
    return `${startMonth} ${startDay}`;
  }

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}-${endDay}`;
  }

  return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
}

export default function TeamSchedule({ schedule }: { schedule: ScheduleEntry[] }) {
  if (schedule.length === 0) {
    return (
      <p className="italic text-brand-gray-500">Schedule coming soon</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-brand-gray-200 font-heading text-xs uppercase tracking-wide text-brand-gray-500">
            <th className="py-2 pr-4">Date</th>
            <th className="py-2 pr-4">Tournament</th>
            <th className="py-2">Location</th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((entry, i) => (
            <tr
              key={`${entry.event}-${entry.startDate}`}
              className={i % 2 === 0 ? "bg-brand-gray-100" : ""}
            >
              <td className="whitespace-nowrap py-2 pr-4 pl-2 font-heading font-semibold text-brand-red">
                {formatDateRange(entry.startDate, entry.endDate)}
              </td>
              <td className="py-2 pr-4 font-semibold">
                {entry.event}
              </td>
              <td className="py-2 text-brand-gray-500">
                {entry.location || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
