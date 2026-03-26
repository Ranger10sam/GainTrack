'use client';

interface WeeklyHeatmapProps {
  habits: string[];
  completionData: Record<string, Record<string, boolean>>;
  weekDates: string[];
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getCellColor(completed: boolean | undefined): string {
  if (completed === undefined) return '#1A1A25';
  return completed ? '#2D6B2D' : '#6B2D2D';
}

export default function WeeklyHeatmap({ habits, completionData, weekDates }: WeeklyHeatmapProps) {
  // Map weekDates to day labels based on actual day of week
  const dayLabels = weekDates.map((dateStr) => {
    const d = new Date(dateStr + 'T12:00:00');
    return DAY_LABELS[d.getDay() === 0 ? 6 : d.getDay() - 1];
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="text-left text-[#55556A] font-normal py-1 pr-2 min-w-[120px] max-w-[140px]">
              Habit
            </th>
            {dayLabels.map((day, i) => (
              <th
                key={i}
                className="text-center text-[#55556A] font-normal py-1 px-1 w-10"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((habitName) => (
            <tr key={habitName}>
              <td className="text-[#8888A0] py-1 pr-2 truncate max-w-[140px]" title={habitName}>
                {habitName}
              </td>
              {weekDates.map((date) => {
                const completed = completionData[date]?.[habitName];
                return (
                  <td key={date} className="py-1 px-1">
                    <div
                      className="w-7 h-7 rounded-md mx-auto"
                      style={{ backgroundColor: getCellColor(completed) }}
                      title={`${habitName} - ${date}: ${
                        completed === undefined ? 'No data' : completed ? 'Done' : 'Missed'
                      }`}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
