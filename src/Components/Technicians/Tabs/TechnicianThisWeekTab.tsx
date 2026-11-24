import { ITechnicianDetail } from '@/types';

interface TechnicianThisWeekTabProps {
  detail: ITechnicianDetail;
}

export default function TechnicianThisWeekTab({ detail }: TechnicianThisWeekTabProps) {
  const schedule = detail.weekDays;

  const totalVisits = schedule.reduce((acc, curr) => acc + curr.visits, 0);
  const totalDone = schedule.reduce((acc, curr) => acc + curr.done, 0);
  const totalRemaining = Math.max(0, totalVisits - totalDone);

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-[#F0F0F3]">
        {schedule.map((dayItem) => {
          const isRest = dayItem.dayOff || dayItem.visits === 0;
          const label = new Date(`${dayItem.date}T12:00:00Z`).toLocaleDateString([], {
            weekday: 'short',
            day: 'numeric',
          });

          return (
            <div key={dayItem.date} className="p-6 text-center space-y-2">
              <p className="text-xs font-medium text-[#6B6D75]">{label}</p>
              <p className={`text-3xl font-bold tracking-tight ${isRest ? 'text-[#D0D5DD]' : 'text-[#1A1A1E]'}`}>
                {dayItem.visits}
              </p>
              <p className={`text-xs font-medium ${isRest ? 'text-[#8E8F96]' : 'text-[#16B364]'}`}>
                {dayItem.dayOff ? 'Rest day' : `${dayItem.done} done`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#F0F0F3] px-6 py-4 bg-white">
        <p className="text-xs text-[#6B6D75]">
          <strong className="font-semibold text-[#1A1A1E]">{totalVisits} visits total this week</strong> · {totalDone} done
          · {totalRemaining} remaining
        </p>
      </div>
    </div>
  );
}
