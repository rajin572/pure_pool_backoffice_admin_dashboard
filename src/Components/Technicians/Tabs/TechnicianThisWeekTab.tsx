import { ITechnicianDetail } from '@/types';

interface TechnicianThisWeekTabProps {
  technician: ITechnicianDetail;
}

export default function TechnicianThisWeekTab({
  technician,
}: TechnicianThisWeekTabProps) {
  const schedule = technician.weekSchedule || [];

  const totalVisits = schedule.reduce((acc, curr) => acc + curr.total, 0);
  const totalDone = schedule.reduce((acc, curr) => acc + curr.done, 0);
  const totalRemaining = Math.max(0, totalVisits - totalDone);

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      {/* 7 Days Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-[#F0F0F3]">
        {schedule.map((dayItem) => {
          const isRest = dayItem.isRestDay || dayItem.total === 0;

          return (
            <div key={dayItem.day} className="p-6 text-center space-y-2">
              <p className="text-xs font-medium text-[#6B6D75]">{dayItem.day}</p>
              <p
                className={`text-3xl font-bold tracking-tight ${isRest ? 'text-[#D0D5DD]' : 'text-[#1A1A1E]'
                  }`}
              >
                {dayItem.total}
              </p>
              <p
                className={`text-xs font-medium ${isRest ? 'text-[#8E8F96]' : 'text-[#16B364]'
                  }`}
              >
                {isRest ? 'Rest day' : `${dayItem.done} done`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="border-t border-[#F0F0F3] px-6 py-4 bg-white">
        <p className="text-xs text-[#6B6D75]">
          <strong className="font-semibold text-[#1A1A1E]">
            {totalVisits} visits total this week
          </strong>{' '}
          · {totalDone} done · {totalRemaining} remaining
        </p>
      </div>
    </div>
  );
}

