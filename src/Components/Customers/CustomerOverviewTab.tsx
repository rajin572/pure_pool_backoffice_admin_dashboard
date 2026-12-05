import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ICustomerDetail } from '@/types';
import { Button } from '@/Components/ui/button';
import { ReuseableForm, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { WEEKDAY_NAMES } from '@/Components/Schedule/visitHelpers';
import SetUpScheduleModal from './SetUpScheduleModal';
import {
  useGetCustomerNotesQuery,
  useCreateCustomerNoteMutation,
} from '@/redux/features/customers/customersApi';
import { useGenerateScheduleMutation } from '@/redux/features/visits/visitsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  detail: ICustomerDetail;
}

const noteSchema = z.object({
  text: z.string().min(1, 'Please enter note content'),
});

type NoteFormValues = z.infer<typeof noteSchema>;

export default function CustomerOverviewTab({ detail }: Props) {
  const { customer, summary, properties, schedules, pools } = detail;
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  const { data: notesData, isFetching: isNotesFetching } = useGetCustomerNotesQuery(customer._id);
  const [createNote, { isLoading: isSavingNote }] = useCreateCustomerNoteMutation();
  const [generateSchedule, { isLoading: isGenerating }] = useGenerateScheduleMutation();
  const notes = notesData?.data ?? [];

  const handleGenerateMoreVisits = async (scheduleId: string) => {
    await tryCatchWrapper(
      generateSchedule,
      { params: { id: scheduleId }, body: { horizonDays: 35 } },
      { toastLoadingMessage: 'Generating upcoming visits...', toastSuccessMessage: 'Upcoming visits generated' }
    );
  };

  const noteForm = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { text: '' },
  });

  const handleSaveNote = async (values: NoteFormValues) => {
    const res = await tryCatchWrapper(
      createNote,
      { params: { customerId: customer._id }, body: { text: values.text } },
      { toastLoadingMessage: 'Saving note...', toastSuccessMessage: 'Note added' }
    );
    if (res?.success) {
      setIsAddingNote(false);
      noteForm.reset();
    }
  };

  const activeSchedule = schedules.find((s) => s.active);
  const primaryProperty = properties[0];

  return (
    <div className="space-y-4">
      {/* VISIT SCHEDULE Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase">VISIT SCHEDULE</div>
          <div className="flex items-center gap-1">
            {activeSchedule && (
              <button
                type="button"
                onClick={() => handleGenerateMoreVisits(activeSchedule._id)}
                disabled={isGenerating}
                className="text-xs font-medium text-[#6B6D75] hover:bg-[#F4F4F2] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                title="Push the generated-visits horizon out by another 35 days"
              >
                {isGenerating ? 'Generating...' : 'Generate more visits'}
              </button>
            )}
            {pools.length > 0 && (
              <button
                type="button"
                onClick={() => setScheduleModalOpen(true)}
                className="text-xs font-medium text-[#1668D6] hover:bg-[#F0F5FD] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {activeSchedule ? 'Edit schedule' : 'Set up schedule'}
              </button>
            )}
          </div>
        </div>
        <p className="text-sm text-[#6B6D75]">
          {activeSchedule
            ? `${activeSchedule.frequency || 'Recurring'} on ${activeSchedule.weekDay != null ? WEEKDAY_NAMES[activeSchedule.weekDay] : '—'} at ${activeSchedule.startTime}${activeSchedule.technicianId ? ` (${activeSchedule.technicianId.name})` : ''}`
            : 'No regular schedule set up yet.'}
        </p>
      </div>

      {pools.length > 0 && <SetUpScheduleModal detail={detail} open={scheduleModalOpen} onClose={() => setScheduleModalOpen(false)} />}

      {/* CONTACT Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase mb-4">
          CONTACT
        </div>
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Phone</span>
            <span className="text-[#1A1A1E] font-medium">{customer.phone || '—'}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Email</span>
            <span className="text-[#1A1A1E] font-medium">{customer.email}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Address</span>
            <span className="text-[#1A1A1E] font-medium">
              {primaryProperty
                ? [primaryProperty.address, primaryProperty.city, primaryProperty.postalCode]
                    .filter(Boolean)
                    .join(', ')
                : '—'}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Language</span>
            <span className="text-[#1A1A1E] font-medium">{customer.preferredLocale || '—'}</span>
          </div>
        </div>
      </div>

      {/* BILLING Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase mb-4">
          BILLING
        </div>
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Plan</span>
            <span className="text-[#1A1A1E] font-medium">
              {summary.plan?.name || summary.billing?.label || '—'}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Annual price</span>
            <span className="text-[#1A1A1E] font-medium">
              {summary.plan ? `€${summary.plan.annualPrice.toLocaleString()}` : '—'}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Renews</span>
            <span className="text-[#1A1A1E] font-medium">
              {summary.plan?.renewsAt ? new Date(summary.plan.renewsAt).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* AT A GLANCE Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase mb-4">
          AT A GLANCE
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-2xl font-bold text-[#1A1A1E] mb-1">{summary.pools}</div>
            <div className="text-xs text-[#8C8E96]">Pools</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-xl font-bold text-[#1A1A1E] mb-1">
              {summary.lastVisitAt ? new Date(summary.lastVisitAt).toLocaleDateString() : '—'}
            </div>
            <div className="text-xs text-[#8C8E96]">Last visit</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-2xl font-bold text-[#1A1A1E] mb-1">{summary.openItems}</div>
            <div className="text-xs text-[#8C8E96]">Open items</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-xl font-bold text-[#1A1A1E] mb-1">
              {summary.contractStatus === 'ACTIVE'
                ? 'Active'
                : summary.contractStatus === 'ENDING_SOON'
                  ? 'Ending soon'
                  : summary.contractStatus === 'NONE'
                    ? '—'
                    : summary.contractStatus}
            </div>
            <div className="text-xs text-[#8C8E96]">Contract</div>
          </div>
        </div>
      </div>

      {/* NOTES Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase">
            NOTES
          </div>
          {!isAddingNote && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddingNote(true)}
              className="text-xs font-medium text-[#1668D6] border-[#E2E4E9] hover:bg-[#F0F5FD] rounded-lg px-3 py-1.5 h-auto cursor-pointer"
            >
              + Add a note
            </Button>
          )}
        </div>

        {isAddingNote && (
          <div className="mb-5 p-4 rounded-xl bg-[#F8F9FA] border border-[#E2E4E9]">
            <ReuseableForm form={noteForm} onSubmit={handleSaveNote} className="space-y-3">
              <FormTextarea
                control={noteForm.control}
                name="text"
                placeholder="Write a note..."
                className="bg-white min-h-[90px] text-xs resize-none"
              />
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setIsAddingNote(false);
                    noteForm.reset();
                  }}
                  className="text-xs text-[#6B6D75] hover:text-[#1A1A1E] px-3 py-1.5 h-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingNote}
                  className="bg-[#1668D6] hover:bg-[#1254AD] text-white text-xs font-medium px-4 py-1.5 h-auto rounded-lg cursor-pointer"
                >
                  Save note
                </Button>
              </div>
            </ReuseableForm>
          </div>
        )}

        <div className="space-y-4">
          {isNotesFetching ? (
            <div className="py-4 flex justify-center">
              <SpinLoader />
            </div>
          ) : notes.length === 0 ? (
            <p className="text-xs text-[#8C8E96] italic">No notes added yet.</p>
          ) : (
            notes.map((note) => (
              <div key={note._id} className="space-y-1">
                <p className="text-sm text-[#1A1A1E] leading-relaxed">{note.text}</p>
                <p className="text-xs text-[#8C8E96]">
                  {note.authorId && typeof note.authorId === 'object' ? note.authorId.name : ''} ·{' '}
                  {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
