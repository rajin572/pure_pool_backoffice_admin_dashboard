import { Button } from '@/Components/ui/button';
import { ITechnicianProfile } from '@/types';

interface TechnicianDetailsTabProps {
  profile: ITechnicianProfile;
  onEditClick: () => void;
}

export default function TechnicianDetailsTab({ profile, onEditClick }: TechnicianDetailsTabProps) {
  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] p-6 shadow-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">ROLE</p>
          <p className="text-sm font-medium text-[#1A1A1E]">
            {profile.kind === 'INSTALLER' ? 'Installer — installations' : 'Technician — regular visits'}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">AREA</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.area || '—'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">SPECIALITY</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.specialties?.join(', ') || '—'}</p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">DAILY CAPACITY</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.dailyCapacity} visits/day</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">PHONE</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.userId?.phone || '—'}</p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">EMAIL</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.userId?.email}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">EMPLOYEE NUMBER</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.employeeCode || '—'}</p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">START DATE</p>
          <p className="text-sm font-medium text-[#1A1A1E]">
            {profile.startDate ? new Date(profile.startDate).toLocaleDateString() : '—'}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#8E8F96] tracking-wider uppercase">NOTES</p>
          <p className="text-sm font-medium text-[#1A1A1E]">{profile.notes || '—'}</p>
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
