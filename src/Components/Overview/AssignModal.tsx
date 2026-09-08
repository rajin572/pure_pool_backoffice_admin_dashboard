import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { useGetAvailableTechniciansQuery } from '@/redux/features/overview/overviewApi';
// import { useAssignJobMutation } from '@/redux/features/overview/overviewApi';
import { ITechnician } from '@/types';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check } from 'lucide-react';
import { FormSelect } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { SelectItem } from '@/Components/ui/select';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

interface Props {
  jobTitle: string;
  jobAddress: string;
  open: boolean;
  onClose: () => void;
}

const mockTechnicians: ITechnician[] = [
  { id: 1, name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8, km: 2.1, suggested: true, available: true },
  { id: 2, name: 'Javier Ruiz', area: 'Madrid Sur', done: 4, total: 7, km: 5.4, suggested: false, available: true },
  { id: 3, name: 'Elena Torres', area: 'Madrid Oeste', done: 3, total: 5, km: 8.2, suggested: false, available: true },
  { id: 4, name: 'Sofía Ramos', area: 'Madrid Norte', done: 4, total: 9, km: 12.1, suggested: false, available: true },
  { id: 5, name: 'Miguel Santos', area: 'Madrid Este', done: 0, total: 6, km: 14.8, suggested: false, available: false },
  { id: 6, name: 'David Navarro', area: 'Madrid Centro', done: 6, total: 6, km: 32.0, suggested: false, available: true },
];

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('');
}

function techWarning(tech: ITechnician): string | null {
  if (!tech.available) return null;
  const full = tech.done >= tech.total;
  const far = tech.km >= 20;
  if (full && far) return `Already has ${tech.total} visits today · ${tech.km} km away`;
  if (full) return `Already has ${tech.total} visits today`;
  if (far) return `${tech.km} km away — this may take a while to reach`;
  return null;
}

const assignSchema = z.object({
  technicianId: z.number().min(1, "Please select a technician"),
  day: z.string().min(1, "Please select a day"),
  time: z.string().min(1, "Please select a time"),
});

type AssignFormValues = z.infer<typeof assignSchema>;

export default function AssignModal({ jobTitle, jobAddress, open, onClose }: Props) {
  const [search, setSearch] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  
  const { data: techsData, isLoading: isTechsLoading } = useGetAvailableTechniciansQuery();
  const technicians = techsData?.data ?? mockTechnicians;

  // const [assignJob, { isLoading }] = useAssignJobMutation();
  const isLoading = false; // TODO: swap when api is ready

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<AssignFormValues>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      technicianId: 0,
      day: 'Today',
      time: '14:00',
    },
  });

  const selectedTechId = watch('technicianId');
  const day = watch('day');
  const time = watch('time');

  const q = search.toLowerCase();
  const filtered = technicians.filter((t) =>
    q === '' || t.name.toLowerCase().includes(q) || t.area.toLowerCase().includes(q)
  );

  const suggested = filtered.find((t) => t.suggested && t.available);
  const others = filtered.filter((t) => !t.suggested || !t.available);
  const selectedTech = technicians.find((t) => t.id === selectedTechId);
  const warning = selectedTech ? techWarning(selectedTech) : null;

  const onSubmit = async () => {

    // TODO: replace with real api call
    setConfirmed(true);
  };

  if (confirmed && selectedTech) {
    return (
      <ReusableModal
        open={open}
        onOpenChange={(v) => !v && onClose()}
        title=""
        maxWidth="sm:max-w-lg"
      >
        <div className="flex flex-col items-center gap-4 text-center py-4">
          <div className="rounded-full flex items-center justify-center w-12 h-12 bg-green-50">
            <Check className="text-green-600" size={24} />
          </div>
          <div>
            <div className="font-semibold mb-1 text-lg text-base-color">Job assigned</div>
            <div className="text-sm text-secondbase-color">
              Assigned to {selectedTech.name}, {day.toLowerCase()} at {time}. They've been notified.
            </div>
          </div>
          <Button onClick={onClose} className="w-full mt-4">
            Done
          </Button>
        </div>
      </ReusableModal>
    );
  }

  const modalFooter = (
    <>
      <Button variant="outline" type="button" onClick={onClose}>
        Cancel
      </Button>
      <Button form="assign-form" type="submit" disabled={!selectedTechId || isLoading}>
        {isLoading ? "Assigning..." : "Assign"}
      </Button>
    </>
  );

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Assign this job"
      maxWidth="sm:max-w-xl"
      footer={modalFooter}
    >
      <form id="assign-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Job info */}
        <div>
          <div className="font-medium text-sm text-base-color">{jobTitle}</div>
          <div className="text-sm mt-0.5 text-secondbase-color">{jobAddress}</div>
        </div>

        {/* Search */}
        <div>
          <label className="block text-xs font-medium mb-1.5 text-secondbase-color">Who should go?</label>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="#9A9CA3" strokeWidth="1.2" />
              <path d="M9.5 9.5L12 12" stroke="#9A9CA3" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search technicians..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 text-sm rounded-lg border border-border bg-input-color text-base-color outline-none h-10"
            />
          </div>
        </div>

        {isTechsLoading ? (
          <div className="py-10 flex justify-center"><SpinLoader /></div>
        ) : (
          <>
            {/* Suggested */}
            {suggested && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10L6 7.8L2.8 10L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A" />
                  </svg>
                  <span className="text-xs font-medium text-[#C77A0A]">Suggested</span>
                </div>
                <TechCard
                  tech={suggested}
                  isSelected={selectedTechId === suggested.id}
                  onSelect={() => setValue('technicianId', suggested.id, { shouldValidate: true })}
                  featured
                />
              </div>
            )}

            {/* Everyone else */}
            {others.length > 0 && (
              <div>
                <div className="text-xs font-medium mb-2 text-secondbase-color">Everyone else</div>
                <div className="space-y-1.5">
                  {others.map((tech) => (
                    <TechCard
                      key={tech.id}
                      tech={tech}
                      isSelected={selectedTechId === tech.id}
                      onSelect={() => { if (tech.available) setValue('technicianId', tech.id, { shouldValidate: true }) }}
                      featured={false}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Error if trying to submit without tech */}
        {errors.technicianId && (
          <p className="text-xs text-error">{errors.technicianId.message}</p>
        )}

        {/* Warning for selected tech */}
        {warning && (
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-[#FDF6EA] border border-border">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-0.5">
              <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
            </svg>
            <span className="text-xs text-[#C77A0A]">{warning}</span>
          </div>
        )}

        {/* When */}
        <div>
          <label className="block text-xs font-medium mb-1.5 text-secondbase-color">When?</label>
          <div className="flex gap-2">
            <Controller
              control={control}
              name="day"
              render={({ field }) => (
                <>
                  {['Today', 'Tomorrow'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => field.onChange(d)}
                      className={cn(
                        "flex-1 text-sm font-medium rounded-lg h-[40px] border cursor-pointer transition-colors",
                        field.value === d ? "border-blue-600 bg-blue-50 text-blue-600" : "border-border bg-primary-color text-base-color hover:bg-gray-50"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </>
              )}
            />
            <div className="flex-1">
              <FormSelect
                control={control as any}
                name="time"
                label=""
              >
                {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'].map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </FormSelect>
            </div>
          </div>
        </div>
      </form>
    </ReusableModal>
  );
}

function TechCard({ tech, isSelected, onSelect, featured }: {
  tech: ITechnician; isSelected: boolean; onSelect: () => void; featured: boolean;
}) {
  const disabled = !tech.available;

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "w-full text-left rounded-lg px-3 py-2.5 transition-all border",
        isSelected ? "border-blue-600 bg-blue-50" : featured ? "border-[#D6D6D0] bg-background-color hover:bg-gray-50" : "border-border bg-primary-color hover:bg-gray-50",
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      )}
    >
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold shrink-0 w-[30px] h-[30px] bg-blue-50 text-blue-600">
          {initials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-base-color">{tech.name}</span>
            {disabled && <span className="text-xs px-1.5 py-0.5 rounded bg-[#FDF6EA] text-[#C77A0A]">Not available</span>}
          </div>
          {featured && !disabled ? (
            <div className="text-xs mt-0.5 text-secondbase-color">
              Closest — {tech.km} km away · Has room today ({tech.done} of {tech.total})
            </div>
          ) : (
            <div className="text-xs mt-0.5 text-[#9A9CA3]">
              {tech.area} · {tech.done} of {tech.total}
            </div>
          )}
        </div>
        {isSelected && (
          <div className="shrink-0 rounded-full flex items-center justify-center w-[18px] h-[18px] bg-blue-600">
            <Check className="text-white" size={10} />
          </div>
        )}
      </div>
    </button>
  );
}
