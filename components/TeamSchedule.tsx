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
    <div className="space-y-3">
      {schedule.map((entry) => (
        <div key={`${entry.event}-${entry.startDate}`} className="flex items-start gap-4">
          <span className="shrink-0 rounded bg-brand-red px-3 py-1 text-xs font-bold text-white">
            {formatDateRange(entry.startDate, entry.endDate)}
          </span>
          <div>
            <p className="font-semibold">{entry.event}</p>
            {entry.location && (
              <p className="text-sm text-brand-gray-500">{entry.location}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
