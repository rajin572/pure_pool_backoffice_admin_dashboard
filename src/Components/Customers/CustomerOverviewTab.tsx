import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ICustomerDetail, ICustomerNote } from '@/types';
import { Button } from '@/Components/ui/button';
import { ReuseableForm, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import SetupScheduleModal from './SetupScheduleModal';

// TODO: wire to useCreateCustomerNoteMutation once the endpoint exists:
/*
import { useCreateCustomerNoteMutation } from '@/redux/features/customers/customersApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

interface Props {
  customer: ICustomerDetail;
}

const noteSchema = z.object({
  content: z.string().min(1, 'Please enter note content'),
});

type NoteFormValues = z.infer<typeof noteSchema>;

export default function CustomerOverviewTab({ customer }: Props) {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [notes, setNotes] = useState<ICustomerNote[]>(customer.notes);
  const [schedule, setSchedule] = useState(customer.schedule);

  // TODO: wire to useCreateCustomerNoteMutation once the endpoint exists:
  /*
  const [createNote] = useCreateCustomerNoteMutation();
  */

  const noteForm = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      content: '',
    },
  });

  const handleSaveNote = async (values: NoteFormValues) => {
    // TODO: wire to useCreateCustomerNoteMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      createNote,
      { customerId: customer.id, content: values.content },
      {
        toastLoadingMessage: 'Saving note...',
        toastSuccessMessage: 'Note added successfully',
      }
    );
    if (res?.success) {
      setIsAddingNote(false);
      noteForm.reset();
    }
    */
    const newNote: ICustomerNote = {
      id: `note-${Date.now()}`,
      content: values.content,
      author: 'Laura García',
      createdAt: 'Just now',
    };
    setNotes([newNote, ...notes]);
    setIsAddingNote(false);
    noteForm.reset();
  };

  return (
    <div className="space-y-4">
      {/* VISIT SCHEDULE Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase mb-3">
          VISIT SCHEDULE
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#6B6D75]">
            {schedule
              ? `${schedule.frequency} on ${schedule.dayOfWeek} at ${schedule.time} (${schedule.technicianName})`
              : 'No regular schedule set up yet.'}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsScheduleModalOpen(true)}
            className="text-xs font-medium text-[#1A1A1E] border-[#E2E4E9] hover:bg-gray-50 rounded-lg px-4 py-2 h-auto cursor-pointer self-start sm:self-auto shrink-0"
          >
            {schedule ? 'Edit schedule' : 'Set up schedule'}
          </Button>
        </div>
      </div>

      {/* CONTACT Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-xs font-semibold text-[#8C8E96] tracking-wider uppercase mb-4">
          CONTACT
        </div>
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Phone</span>
            <span className="text-[#1A1A1E] font-medium">{customer.contact.phone}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Email</span>
            <span className="text-[#1A1A1E] font-medium">{customer.contact.email}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Address</span>
            <span className="text-[#1A1A1E] font-medium">{customer.contact.address}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Language</span>
            <span className="text-[#1A1A1E] font-medium">{customer.contact.language}</span>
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
            <span className="text-[#1A1A1E] font-medium">{customer.billing.plan}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Annual price</span>
            <span className="text-[#1A1A1E] font-medium">{customer.billing.annualPrice}</span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-28 text-[#8C8E96]">Renews</span>
            <span className="text-[#1A1A1E] font-medium">{customer.billing.renews}</span>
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
            <div className="text-2xl font-bold text-[#1A1A1E] mb-1">
              {customer.atAGlance.pools}
            </div>
            <div className="text-xs text-[#8C8E96]">Pools</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-xl font-bold text-[#1A1A1E] mb-1">
              {customer.atAGlance.lastVisit}
            </div>
            <div className="text-xs text-[#8C8E96]">Last visit</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-2xl font-bold text-[#1A1A1E] mb-1">
              {customer.atAGlance.openItems}
            </div>
            <div className="text-xs text-[#8C8E96]">Open items</div>
          </div>
          <div className="bg-[#F8F9FA] rounded-xl p-4 text-center border border-[#F0F1F3]">
            <div className="text-xl font-bold text-[#1A1A1E] mb-1">
              {customer.atAGlance.contract}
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

        {/* Inline Add Note Form (Pure Pool Backoffice-3.png) */}
        {isAddingNote && (
          <div className="mb-5 p-4 rounded-xl bg-[#F8F9FA] border border-[#E2E4E9]">
            <ReuseableForm form={noteForm} onSubmit={handleSaveNote} className="space-y-3">
              <FormTextarea
                control={noteForm.control}
                name="content"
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
                  className="bg-[#1668D6] hover:bg-[#1254AD] text-white text-xs font-medium px-4 py-1.5 h-auto rounded-lg cursor-pointer"
                >
                  Save note
                </Button>
              </div>
            </ReuseableForm>
          </div>
        )}

        {/* Notes List */}
        <div className="space-y-4">
          {notes.length === 0 ? (
            <p className="text-xs text-[#8C8E96] italic">No notes added yet.</p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="space-y-1">
                <p className="text-sm text-[#1A1A1E] leading-relaxed">{note.content}</p>
                <p className="text-xs text-[#8C8E96]">
                  {note.author} · {note.createdAt}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Setup Schedule Modal */}
      <SetupScheduleModal
        customer={customer}
        open={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onScheduleSaved={(newSched) => setSchedule(newSched)}
      />
    </div>
  );
}

