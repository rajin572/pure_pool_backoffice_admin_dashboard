import { Button } from '@/Components/ui/button';
import { ITechnicianDetail } from '@/types';

interface TechnicianDetailsTabProps {
  technician: ITechnicianDetail;
  onEditClick: () => void;
}

export default function TechnicianDetailsTab({
  technician,
  onEditClick,
}: TechnicianDetailsTabProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] p-6 shadow-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
        {/* Row 1 */}
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            AREA
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.area}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            SPECIALITY
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.speciality}</p>
        </div>

        {/* Row 2 */}
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            VISITS PER DAY
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.visitsPerDay}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            PHONE
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.phone}</p>
        </div>

        {/* Row 3 */}
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            EMAIL
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.email}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            EMPLOYEE NUMBER
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.employeeNumber}</p>
        </div>

        {/* Row 4 */}
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            START DATE
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.startDate}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">
            NOTES
          </p>
          <p className="text-sm font-medium text-[#1A1A1E]">{technician.notes || '—'}</p>
        </div>
      </div>

      <div className="pt-2">
        <Button
          type="button"
          onClick={onEditClick}
          className="h-9 px-4 rounded-lg text-xs font-medium bg-[#EFEFEF] hover:bg-[#E2E2E6] text-[#1A1A1E] shadow-none cursor-pointer"
        >
          Edit details
        </Button>
      </div>
    </div>
  );
}

