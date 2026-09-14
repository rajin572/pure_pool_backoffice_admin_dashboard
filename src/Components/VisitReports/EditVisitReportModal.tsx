import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import {
  ReuseableForm,
  FormInput,
  FormSelect,
  SelectItem,
  FormDatePicker,
  FormTextarea,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IVisitReportItem } from '@/types';

// TODO: wire to useUpdateVisitReportMutation once the endpoint exists.
/*
import { useUpdateVisitReportMutation } from '@/redux/features/visitReports/visitReportsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface EditVisitReportFormValues {
  customer: string;
  pool: string;
  technician: string;
  date?: Date;
  pH: string;
  chlorine: string;
  customerNote: string;
  officeNote: string;
}

interface EditVisitReportModalProps {
  open: boolean;
  onClose: () => void;
  report: IVisitReportItem | null;
}

export default function EditVisitReportModal({
  open,
  onClose,
  report,
}: EditVisitReportModalProps) {
  // TODO: wire to useUpdateVisitReportMutation once the endpoint exists.
  /*
  const [updateVisitReport, { isLoading }] = useUpdateVisitReportMutation();
  */
  const isLoading = false;

  const form = useForm<EditVisitReportFormValues>({
    defaultValues: {
      customer: '',
      pool: '',
      technician: '',
      pH: '',
      chlorine: '',
      customerNote: '',
      officeNote: '',
    },
  });

  const { control, reset } = form;

  useEffect(() => {
    if (report) {
      reset({
        customer: report.customer,
        pool: report.pool,
        technician: report.technician,
        pH: report.pH,
        chlorine: report.chlorine,
        customerNote: report.customerNote?.replace(/^[“”"]|[“”"]$/g, '') || '',
        officeNote: report.officeNote?.replace(/^[“”"]|[“”"]$/g, '') || '',
      });
    }
  }, [report, reset]);

  const handleSubmit = async (_values: EditVisitReportFormValues) => {
    // TODO: wire to useUpdateVisitReportMutation once the endpoint exists.
    /*
    if (!report) return;
    const res = await tryCatchWrapper(
      updateVisitReport,
      {
        body: {
          id: report.id,
          ...values,
        },
      },
      { toastLoadingMessage: 'Updating visit report...' }
    );
    if (res?.success) {
      onClose();
    }
    */

    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Edit Visit Report"
      description={`Update visit report details for ${report?.customer ?? 'customer'}`}
      maxWidth="sm:max-w-xl"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} id="edit-visit-report-form">
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              control={control}
              name="customer"
              label="Customer"
              placeholder="Customer name"
            />
            <FormInput
              control={control}
              name="pool"
              label="Pool"
              placeholder="Pool name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              label="Date"
              placeholder="Pick a date"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormInput
              control={control}
              name="pH"
              label="pH Reading"
              placeholder="7.4"
            />
            <FormInput
              control={control}
              name="chlorine"
              label="Chlorine Reading"
              placeholder="1.2"
            />
          </div>

          <FormTextarea
            control={control}
            name="customerNote"
            label="What the customer sees"
            placeholder="Notes sent to customer"
            rows={2}
          />

          <FormTextarea
            control={control}
            name="officeNote"
            label="Note to the office"
            placeholder="Private office note"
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
              Save Changes
            </Button>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

