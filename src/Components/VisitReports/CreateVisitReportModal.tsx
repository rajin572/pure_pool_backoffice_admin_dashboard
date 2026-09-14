import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import {
  ReuseableForm,
  FormInput,
  FormSelect,
  SelectItem,
  FormDatePicker,
  FormTimePicker,
  FormUpload,
  FormTextarea,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';

// TODO: wire to useCreateVisitReportMutation once the endpoint exists.
/*
import { useCreateVisitReportMutation } from '@/redux/features/visitReports/visitReportsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface CreateVisitReportFormValues {
  customer: string;
  pool: string;
  technician: string;
  date?: Date;
  arrivedAt?: Date;
  leftAt?: Date;
  pH: string;
  chlorine: string;
  alkalinity: string;
  temperature: string;
  customerNote: string;
  officeNote: string;
  photos?: File[];
}

interface CreateVisitReportModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateVisitReportModal({ open, onClose }: CreateVisitReportModalProps) {
  // TODO: wire to useCreateVisitReportMutation once the endpoint exists.
  /*
  const [createVisitReport, { isLoading }] = useCreateVisitReportMutation();
  */
  const isLoading = false;

  const form = useForm<CreateVisitReportFormValues>({
    defaultValues: {
      customer: '',
      pool: '',
      technician: '',
      pH: '7.4',
      chlorine: '1.5',
      alkalinity: '100',
      temperature: '24',
      customerNote: '',
      officeNote: '',
    },
  });

  const { control, reset } = form;

  const handleSubmit = async (_values: CreateVisitReportFormValues) => {
    // TODO: wire to useCreateVisitReportMutation once the endpoint exists.
    /*
    const payload = {
      customerId: values.customer,
      poolId: values.pool,
      technician: values.technician,
      date: values.date?.toISOString() || '',
      arrivedAt: values.arrivedAt ? format(values.arrivedAt, 'HH:mm') : undefined,
      leftAt: values.leftAt ? format(values.leftAt, 'HH:mm') : undefined,
      pH: values.pH,
      chlorine: values.chlorine,
      alkalinity: values.alkalinity,
      temperature: values.temperature,
      customerNote: values.customerNote,
      officeNote: values.officeNote,
    };

    const res = await tryCatchWrapper(
      createVisitReport,
      { body: payload },
      { toastLoadingMessage: 'Creating visit report...' }
    );
    if (res?.success) {
      reset();
      onClose();
    }
    */

    reset();
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Create Visit Report"
      description="Record pool maintenance details and chemical readings"
      maxWidth="sm:max-w-2xl"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} id="create-visit-report-form">
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              control={control}
              name="customer"
              label="Customer"
              placeholder="e.g. Miramar Hotel"
            />
            <FormInput
              control={control}
              name="pool"
              label="Pool Name"
              placeholder="e.g. Main Pool"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormSelect
              control={control}
              name="technician"
              label="Technician"
              placeholder="Select technician"
            >
              <SelectItem value="Carlos Martínez">Carlos Martínez</SelectItem>
              <SelectItem value="Javier Ruiz">Javier Ruiz</SelectItem>
              <SelectItem value="Elena Torres">Elena Torres</SelectItem>
              <SelectItem value="Sofía Ramos">Sofía Ramos</SelectItem>
              <SelectItem value="David Navarro">David Navarro</SelectItem>
            </FormSelect>

            <FormDatePicker
              control={control}
              name="date"
              label="Visit Date"
              placeholder="Select date"
            />

            <FormTimePicker
              control={control}
              name="arrivedAt"
              label="Arrived At"
              placeholder="09:00"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <FormInput
              control={control}
              name="pH"
              label="pH Reading"
              placeholder="7.4"
            />
            <FormInput
              control={control}
              name="chlorine"
              label="Chlorine (ppm)"
              placeholder="1.5"
            />
            <FormInput
              control={control}
              name="alkalinity"
              label="Alkalinity (ppm)"
              placeholder="100"
            />
            <FormInput
              control={control}
              name="temperature"
              label="Temp (°C)"
              placeholder="24"
            />
          </div>

          <FormUpload
            control={control}
            name="photos"
            label="Visit Photos (Before & After)"
            maxFiles={4}
          />

          <FormTextarea
            control={control}
            name="customerNote"
            label="What the customer sees"
            placeholder="Notes sent to the customer..."
            rows={2}
          />

          <FormTextarea
            control={control}
            name="officeNote"
            label="Note to the office (Internal)"
            placeholder="Private notes for the team..."
            rows={2}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-[#1668D6] hover:bg-[#1255B0] text-white"
            >
              Create Report
            </Button>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

