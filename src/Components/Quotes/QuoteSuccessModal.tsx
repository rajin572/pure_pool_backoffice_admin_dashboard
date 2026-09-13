import React from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';

interface QuoteSuccessModalProps {
  open: boolean;
  customerName: string;
  onBackToQuotes: () => void;
}

export const QuoteSuccessModal: React.FC<QuoteSuccessModalProps> = ({
  open,
  customerName,
  onBackToQuotes,
}) => {
  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onBackToQuotes();
      }}
      title=""
      showXCloseButton={false}
      maxWidth="sm:max-w-[420px]"
    >
      <div className="flex flex-col items-center justify-center text-center py-6 px-2">
        <div
          className="rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ width: 56, height: 56, backgroundColor: '#ECFAF4' }}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <path
              d="M6 13L11 18L20 8"
              stroke="#0F9F6E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3 className="font-semibold text-lg text-[#16171A] mb-1.5">
          Quote sent to {customerName}
        </h3>
        <p className="text-sm text-[#6B6D75] mb-6">
          They'll see it in their app and can accept or turn it down.
        </p>
        <button
          onClick={onBackToQuotes}
          className="text-sm font-medium px-6 py-2.5 rounded-lg text-white transition-colors cursor-pointer bg-[#1668D6] hover:bg-[#1357b3]"
        >
          Back to quotes
        </button>
      </div>
    </ReusableModal>
  );
};

export default QuoteSuccessModal;

