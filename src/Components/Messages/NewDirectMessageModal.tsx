import { useMemo, useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { IConversation } from '@/types';
import { usePeopleOptions } from './usePeople';
import { useCreateConversationMutation } from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  open: boolean;
  onClose: () => void;
  onConversationStarted?: (conversation: IConversation) => void;
}

export default function NewDirectMessageModal({ open, onClose, onConversationStarted }: Props) {
  const [createConversation, { isLoading }] = useCreateConversationMutation();
  const people = usePeopleOptions();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(
    () => people.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [people, searchTerm],
  );

  const handleClose = () => {
    setSearchTerm('');
    onClose();
  };

  const handleSelect = async (personId: string) => {
    const res = await tryCatchWrapper(
      createConversation,
      { body: { kind: 'DIRECT', participants: [personId] } },
      { showToast: false },
    );
    if (res?.success) {
      onConversationStarted?.(res.data.data);
      handleClose();
    }
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      title="New direct message"
      maxWidth="sm:max-w-[420px]"
      showXCloseButton={false}
      contentClassName="max-h-[80vh] overflow-y-auto px-6 py-2"
    >
      <div className="space-y-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search staff and technicians..."
          autoFocus
          className="w-full bg-white border border-[#E8E8E4] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#9A9CA3] outline-none focus:border-[#1668D6]"
        />

        <div className="max-h-72 overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#9A9CA3] py-6 text-center">No one matches "{searchTerm}".</p>
          ) : (
            filtered.map((person) => (
              <button
                key={person.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleSelect(person.id)}
                className="w-full text-left px-3 py-2.5 text-sm text-[#1A1A1E] hover:bg-[#F6F7F9] rounded-lg transition-colors cursor-pointer flex items-center justify-between disabled:opacity-50"
              >
                <span className="font-medium">{person.name}</span>
                <span className="text-xs text-[#9A9CA3]">{person.role}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </ReusableModal>
  );
}
