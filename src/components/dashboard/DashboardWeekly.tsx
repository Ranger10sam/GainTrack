'use client';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getWeekDates(): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  // Adjust so Monday = 0
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

interface DayStatus {
  date: string;
  label: string;
  status: 'full' | 'partial' | 'empty';
  isToday: boolean;
}

export default function DashboardWeekly() {
  const todayStr = new Date().toISOString().split('T')[0];
  const weekDates = getWeekDates();

  // For now, mark today as partial if there's any data, others as empty
  // This would be enhanced with actual weekly data from the store
  const days: DayStatus[] = weekDates.map((date, i) => ({
    date,
    label: DAY_LABELS[i],
    status: date === todayStr ? 'partial' : 'empty',
    isToday: date === todayStr,
  }));

  function getDotColor(status: DayStatus['status']): string {
    switch (status) {
      case 'full':
        return '#C5F467';
      case 'partial':
        return '#FFD700';
      case 'empty':
        return '#2A2A38';
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
        This Week
      </h2>

      <div className="flex items-center justify-between px-2">
        {days.map((day) => (
          <div key={day.date} className="flex flex-col items-center gap-1.5">
            <span
              className={`text-[10px] ${
                day.isToday ? 'text-[#E8E8F0] font-semibold' : 'text-[#55556A]'
              }`}
            >
              {day.label}
            </span>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                day.isToday ? 'ring-2 ring-accent-nutrition ring-offset-2 ring-offset-[#0A0A0F]' : ''
              }`}
              style={{ backgroundColor: getDotColor(day.status) }}
            >
              {day.status === 'full' && (
                <svg width="14" height="14" viewBox="0 0 14 14" className="text-[#0A0A0F]">
                  <path
                    d="M2 7.5L5.5 11L12 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
