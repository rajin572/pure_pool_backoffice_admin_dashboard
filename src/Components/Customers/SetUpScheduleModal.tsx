import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormSelect, SelectItem, FormTimePicker } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { ICustomerDetail, TScheduleFrequency } from '@/types';
import { WEEKDAY_NAMES } from '@/Components/Schedule/visitHelpers';
import { useGetTechniciansQuery } from '@/redux/features/technicians/techniciansApi';
import { useGetSchedulesQuery, useCreateScheduleMutation } from '@/redux/features/visits/visitsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  detail: ICustomerDetail;
  open: boolean;
  onClose: () => void;
}

interface FormValues {
  poolId: string;
  frequency: TScheduleFrequency;
  weekDay: string;
  startTime: Date;
  technicianId: string;
}

export default function SetUpScheduleModal({ detail, open, onClose }: Props) {
  const { data: techData } = useGetTechniciansQuery(undefined, { skip: !open });
  const technicians = techData?.data ?? [];
  const [createSchedule, { isLoading }] = useCreateScheduleMutation();

  const form = useForm<FormValues>({
    defaultValues: { poolId: detail.pools[0]?._id || '', frequency: 'WEEKLY', weekDay: '1', startTime: (() => { const d = new Date(); d.setHours(9, 0, 0, 0); return d; })(), technicianId: '' },
  });
  const { control, watch } = form;
  const poolId = watch('poolId');

  const { data: existingData } = useGetSchedulesQuery({ poolId, active: true }, { skip: !poolId || !open });
  const hasActiveSchedule = (existingData?.data?.length ?? 0) > 0;

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleSubmit = async (values: FormValues) => {
    const startTime = `${String(values.startTime.getHours()).padStart(2, '0')}:${String(values.startTime.getMinutes()).padStart(2, '0')}`;
    const res = await tryCatchWrapper(
      createSchedule,
      {
        body: {
          poolId: values.poolId,
          frequency: values.frequency,
          weekDay: Number(values.weekDay),
          startTime,
          technicianId: values.technicianId || undefined,
          replace: hasActiveSchedule || undefined,
        },
      },
      { toastLoadingMessage: 'Setting up schedule...', toastSuccessMessage: 'Schedule set up — visits generated for the next 35 days' }
    );
    if (res?.success) handleClose();
  };

  return (
    <ReusableModal open={open} onOpenChange={(v) => !v && handleClose()} title="Set up schedule" description="Create a recurring maintenance visit pattern for this pool" maxWidth="sm:max-w-[520px]">
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <FormSelect control={control} name="poolId" label="Pool" placeholder="Select a pool">
          {detail.pools.map((p) => (
            <SelectItem key={p._id} value={p._id}>
              {p.name}
            </SelectItem>
          ))}
        </FormSelect>

        {hasActiveSchedule && (
          <p className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">
            This pool already has an active schedule — saving will replace it and regenerate upcoming visits.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect control={control} name="frequency" label="Frequency" placeholder="Select frequency">
            <SelectItem value="WEEKLY">Weekly</SelectItem>
            <SelectItem value="FORTNIGHTLY">Fortnightly</SelectItem>
          </FormSelect>

          <FormSelect control={control} name="weekDay" label="Day of week" placeholder="Select day">
            {WEEKDAY_NAMES.map((name, i) => (
              <SelectItem key={i} value={String(i)}>
                {name}
              </SelectItem>
            ))}
          </FormSelect>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormTimePicker control={control} name="startTime" label="Start time" formatString="HH:mm" timeFormat="24-hour" />

          <FormSelect control={control} name="technicianId" label="Technician (optional)" placeholder="Auto-assign later">
            {technicians.map((t) => (
              <SelectItem key={t._id} value={t.userId?._id || ''}>
                {t.userId?.name}
                {t.kind === 'INSTALLER' ? ' (Installer)' : ''}
              </SelectItem>
            ))}
          </FormSelect>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading || !poolId} className="bg-[#1668D6] hover:bg-[#1255B0] text-white">
            {isLoading ? 'Saving...' : 'Set up schedule'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
