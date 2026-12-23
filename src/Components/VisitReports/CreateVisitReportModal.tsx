import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { ReuseableForm, FormInput, FormUpload, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IVisit } from '@/types';
import { nameOf } from '@/Components/Schedule/visitHelpers';
import { useGetVisitsQuery } from '@/redux/features/visits/visitsApi';
import { useOfficeCreateReportMutation } from '@/redux/features/visitReports/visitReportsApi';
import { uploadFiles } from '@/utils/apiFiles';
import type { FileWithPreview } from '@/Components/ui/CustomUi/ReuseForm/FileUpload';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const CHECKLIST_TASKS = ['Skimmed the surface', 'Brushed the walls', 'Vacuumed the floor', 'Emptied the baskets', 'Checked the filter', 'Chemical top-up'];

export interface CreateVisitReportFormValues {
  pH: string;
  chlorine: string;
  alkalinity: string;
  temperature: string;
  customerNote: string;
  officeNote: string;
  // FormUpload stores { file, preview } entries, not bare File objects.
  beforePhotos?: FileWithPreview[];
  afterPhotos?: FileWithPreview[];
}

interface CreateVisitReportModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateVisitReportModal({ open, onClose }: CreateVisitReportModalProps) {
  const [selectedVisit, setSelectedVisit] = useState<IVisit | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [isUploading, setIsUploading] = useState(false);

  const { data: visitsData, isFetching: isVisitsFetching } = useGetVisitsQuery({ status: 'IN_PROGRESS', limit: 50 }, { skip: !open });
  const visits = visitsData?.data ?? [];
  const [officeCreateReport, { isLoading }] = useOfficeCreateReportMutation();

  const form = useForm<CreateVisitReportFormValues>({
    defaultValues: { pH: '7.4', chlorine: '1.5', alkalinity: '100', temperature: '24', customerNote: '', officeNote: '' },
  });
  const { control, reset } = form;

  const handleClose = () => {
    reset();
    setSelectedVisit(null);
    setChecked({});
    onClose();
  };

  const isBusy = isLoading || isUploading;

  const handleSubmit = async (values: CreateVisitReportFormValues) => {
    if (!selectedVisit) return;
    setIsUploading(true);
    let beforePhotos: { url: string }[] = [];
    let afterPhotos: { url: string }[] = [];
    try {
      const filesOf = (list?: FileWithPreview[]) => (list ?? []).map((p) => p.file);
      if (values.beforePhotos?.length) beforePhotos = (await uploadFiles(filesOf(values.beforePhotos))).map((f) => ({ url: f.url }));
      if (values.afterPhotos?.length) afterPhotos = (await uploadFiles(filesOf(values.afterPhotos))).map((f) => ({ url: f.url }));
    } catch (e) {
      setIsUploading(false);
      toast.error(e instanceof Error ? e.message : 'Photo upload failed');
      return;
    }
    setIsUploading(false);

    const res = await tryCatchWrapper(
      officeCreateReport,
      {
        body: {
          visitId: selectedVisit._id,
          waterReadings: [
            { name: 'pH', value: Number(values.pH), unit: '' },
            { name: 'Chlorine', value: Number(values.chlorine), unit: 'ppm' },
            { name: 'Alkalinity', value: Number(values.alkalinity), unit: 'ppm' },
            { name: 'Temperature', value: Number(values.temperature), unit: '°C' },
          ],
          beforePhotos,
          afterPhotos,
          checklist: CHECKLIST_TASKS.map((task) => ({ task, done: !!checked[task] })),
          customerNotes: values.customerNote || undefined,
          internalNotes: values.officeNote || undefined,
        },
      },
      { toastLoadingMessage: 'Creating visit report...', toastSuccessMessage: 'Report created and sent for review' }
    );
    if (res?.success) handleClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      title="Create Visit Report"
      description={selectedVisit ? `${nameOf(selectedVisit.customerId)} · ${nameOf(selectedVisit.poolId)}` : 'Pick the in-progress visit this report is for'}
      maxWidth="sm:max-w-2xl"
    >
      {!selectedVisit ? (
        <div className="space-y-2 py-2">
          {isVisitsFetching ? (
            <div className="py-10 flex justify-center">
              <SpinLoader />
            </div>
          ) : visits.length === 0 ? (
            <p className="text-sm text-[#6B6D75] py-6 text-center">No visits are currently in progress. A technician must start a visit before the office can submit a report for it.</p>
          ) : (
            visits.map((v) => (
              <button
                key={v._id}
                type="button"
                onClick={() => setSelectedVisit(v)}
                className="w-full text-left rounded-lg px-4 py-3 transition-colors cursor-pointer border border-[#E8E8E4] hover:border-[#1668D6] hover:bg-[#F0F5FD]"
              >
                <div className="text-sm font-medium text-[#16171A]">
                  {nameOf(v.customerId)} · {nameOf(v.poolId)}
                </div>
                <div className="text-xs mt-0.5 text-[#9A9CA3]">
                  {nameOf(v.technicianId)} · started {v.startedAt ? new Date(v.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </div>
              </button>
            ))
          )}
          <div className="flex justify-end pt-4 border-t border-[#E8E8E4]">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <ReuseableForm form={form} onSubmit={handleSubmit} id="create-visit-report-form">
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <FormInput control={control} name="pH" label="pH Reading" placeholder="7.4" />
              <FormInput control={control} name="chlorine" label="Chlorine (ppm)" placeholder="1.5" />
              <FormInput control={control} name="alkalinity" label="Alkalinity (ppm)" placeholder="100" />
              <FormInput control={control} name="temperature" label="Temp (°C)" placeholder="24" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-[#16171A]">Work done</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                {CHECKLIST_TASKS.map((task) => (
                  <label key={task} className="flex items-center gap-2 text-sm text-[#3A3B40] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!checked[task]}
                      onChange={(e) => setChecked((prev) => ({ ...prev, [task]: e.target.checked }))}
                      className="accent-blue-600 cursor-pointer"
                    />
                    {task}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormUpload control={control} name="beforePhotos" label="Before photos" maxFiles={4} />
              <FormUpload control={control} name="afterPhotos" label="After photos" maxFiles={4} />
            </div>

            <FormTextarea control={control} name="customerNote" label="What the customer sees" placeholder="Notes sent to the customer..." rows={2} />
            <FormTextarea control={control} name="officeNote" label="Note to the office (Internal)" placeholder="Private notes for the team..." rows={2} />

            <div className="flex justify-between gap-3 pt-4 border-t border-[#E8E8E4]">
              <Button type="button" variant="outline" onClick={() => setSelectedVisit(null)} disabled={isBusy}>
                ← Change visit
              </Button>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isBusy}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isBusy} className="bg-[#1668D6] hover:bg-[#1255B0] text-white">
                  {isUploading ? 'Uploading photos...' : isLoading ? 'Creating...' : 'Create Report'}
                </Button>
              </div>
            </div>
          </div>
        </ReuseableForm>
      )}
    </ReusableModal>
  );
}
