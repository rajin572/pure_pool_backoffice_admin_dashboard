import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { X } from 'lucide-react';
import { IConversation } from '@/types';
import { usePeopleOptions, IPersonOption } from './usePeople';
import { useCreateConversationMutation } from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface CreateGroupFormValues {
  groupName: string;
}

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onGroupCreated?: (newGroup: IConversation) => void;
}

export default function CreateGroupModal({ open, onClose, onGroupCreated }: CreateGroupModalProps) {
  const [createConversation, { isLoading }] = useCreateConversationMutation();
  const people = usePeopleOptions();

  const form = useForm<CreateGroupFormValues>({ defaultValues: { groupName: '' } });
  const { control, reset, watch } = form;
  const groupName = watch('groupName');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<IPersonOption[]>([]);

  const availableOptions = useMemo(
    () =>
      people.filter(
        (p) => !selectedMembers.some((m) => m.id === p.id) && p.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [people, selectedMembers, searchTerm],
  );

  const handleAddMember = (member: IPersonOption) => {
    setSelectedMembers((prev) => [...prev, member]);
    setSearchTerm('');
  };

  const handleRemoveMember = (id: string) => {
    setSelectedMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleClose = () => {
    reset();
    setSelectedMembers([]);
    setSearchTerm('');
    onClose();
  };

  const handleSubmit = async (values: CreateGroupFormValues) => {
    if (!values.groupName.trim()) return;
    const res = await tryCatchWrapper(
      createConversation,
      { body: { kind: 'GROUP', name: values.groupName.trim(), participants: selectedMembers.map((m) => m.id) } },
      { toastLoadingMessage: 'Creating group...', toastSuccessMessage: 'Group created' },
    );
    if (res?.success) {
      onGroupCreated?.(res.data.data);
      handleClose();
    }
  };

  const canSubmit = groupName?.trim().length > 0;

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
      title="Create a group"
      maxWidth="sm:max-w-[480px]"
      showXCloseButton={false}
      contentClassName="max-h-[85vh] overflow-y-auto px-6 py-2"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          control={control}
          name="groupName"
          label="Group name"
          placeholder="e.g. North Zone Technicians"
          inputClassName="bg-white! border-[#E8E8E4]! rounded-xl! py-3!"
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#1A1A1E]">Add people</label>
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search staff and technicians..."
              className="w-full bg-white border border-[#E8E8E4] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#9A9CA3] outline-none focus:border-[#1668D6]"
            />
          </div>

          {availableOptions.length > 0 && (
            <div className="border border-[#E8E8E4] rounded-xl p-2 max-h-44 overflow-y-auto space-y-1">
              {availableOptions.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => handleAddMember(person)}
                  className="w-full text-left px-3 py-2 text-sm text-[#1A1A1E] hover:bg-[#F6F7F9] rounded-lg transition-colors cursor-pointer flex items-center justify-between"
                >
                  <span>{person.name}</span>
                  <span className="text-xs text-[#9A9CA3]">{person.role}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedMembers.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-[#6B6D75]">Selected ({selectedMembers.length})</p>
            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {selectedMembers.map((member) => (
                <div key={member.id} className="flex items-center justify-between px-3.5 py-2.5 bg-[#F2F5F9] rounded-xl text-sm text-[#1A1A1E]">
                  <span>{member.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member.id)}
                    className="text-[#9A9CA3] hover:text-[#1A1A1E] p-0.5 rounded-full hover:bg-white/60 transition-colors cursor-pointer"
                    title={`Remove ${member.name}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            className="rounded-xl px-5 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-sm font-medium border-0 shadow-none cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit || isLoading}
            className={`rounded-xl px-5 py-2 text-sm font-medium transition-colors shadow-none ${canSubmit
              ? 'bg-[#1668D6] hover:bg-[#1255B0] text-white cursor-pointer'
              : 'bg-[#F2F4F7] text-[#98A2B3] hover:bg-[#F2F4F7] cursor-not-allowed'
              }`}
          >
            {isLoading ? 'Creating...' : 'Create group'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
