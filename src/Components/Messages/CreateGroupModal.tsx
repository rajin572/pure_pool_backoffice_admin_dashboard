import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { X } from 'lucide-react';
import { IMessageMember, IChatConversation } from '@/types';
import { AVAILABLE_STAFF } from './data';

// TODO: wire to useCreateGroupMutation once the endpoint exists.
/*
import { useCreateGroupMutation } from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface CreateGroupFormValues {
  groupName: string;
}

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onGroupCreated?: (newGroup: IChatConversation) => void;
}

export default function CreateGroupModal({
  open,
  onClose,
  onGroupCreated,
}: CreateGroupModalProps) {
  // TODO: wire to useCreateGroupMutation once the endpoint exists.
  /*
  const [createGroupMutation, { isLoading }] = useCreateGroupMutation();
  */
  const isLoading = false;

  const form = useForm<CreateGroupFormValues>({
    defaultValues: {
      groupName: '',
    },
  });

  const { control, reset, watch } = form;
  const groupName = watch('groupName');

  // Search people inside modal
  const [searchTerm, setSearchTerm] = useState('');

  // Selected members (starts empty to match Pure Pool Backoffice-3.png)
  const [selectedMembers, setSelectedMembers] = useState<IMessageMember[]>([]);

  // Unselected staff available for adding
  const availableOptions = useMemo(() => {
    return AVAILABLE_STAFF.filter(
      (staff) =>
        !selectedMembers.some((m) => m.id === staff.id) &&
        staff.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [selectedMembers, searchTerm]);

  const handleAddMember = (member: IMessageMember) => {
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

    // TODO: wire to useCreateGroupMutation once the endpoint exists.
    /*
    const payload = {
      groupName: values.groupName,
      memberIds: selectedMembers.map((m) => m.id),
    };
    const res = await tryCatchWrapper(
      createGroupMutation,
      { body: payload },
      { toastLoadingMessage: 'Creating group...', toastSuccessMessage: 'Group created' }
    );
    if (res?.success) {
      handleClose();
      onGroupCreated?.(res.data?.data);
      return;
    }
    */

    const initials = values.groupName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'GR';

    const newGroup: IChatConversation = {
      id: `c-group-${Date.now()}`,
      name: values.groupName,
      type: 'group',
      initials,
      subtitle: `Group · ${selectedMembers.length} members`,
      lastMessage: 'Group created',
      lastMessageTime: 'Just now',
      unreadCount: 0,
      members: selectedMembers,
    };

    onGroupCreated?.(newGroup);
    handleClose();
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
        {/* Group Name input */}
        <FormInput
          control={control}
          name="groupName"
          label="Group name"
          placeholder="e.g. North Zone Technicians"
          inputClassName="bg-white! border-[#E8E8E4]! rounded-xl! py-3!"
        />

        {/* Add people section */}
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

          {/* Suggested List */}
          {availableOptions.length > 0 && (
            <div className="border border-[#E8E8E4] rounded-xl p-2 max-h-44 overflow-y-auto space-y-1">
              {availableOptions.map((staff) => (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => handleAddMember(staff)}
                  className="w-full text-left px-3 py-2 text-sm text-[#1A1A1E] hover:bg-[#F6F7F9] rounded-lg transition-colors cursor-pointer block"
                >
                  {staff.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected people list matching Pure Pool Backoffice-2.png */}
        {selectedMembers.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-[#6B6D75]">
              Selected ({selectedMembers.length})
            </p>
            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {selectedMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between px-3.5 py-2.5 bg-[#F2F5F9] rounded-xl text-sm text-[#1A1A1E]"
                >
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

        {/* Footer buttons */}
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
