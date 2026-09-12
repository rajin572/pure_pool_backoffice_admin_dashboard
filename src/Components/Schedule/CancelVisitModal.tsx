import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Visit } from './ScheduleData';

interface Props {
  visit: Visit;
  techName: string;
  onClose: () => void;
  open: boolean;
  onConfirmCancel?: () => void;
}

const CANCEL_REASONS = [
  'Customer requested',
  'No longer needed',
  'Rescheduling for another day',
  'Other',
];

export default function CancelVisitModal({ visit, techName, onClose, open, onConfirmCancel }: Props) {
  const [reason, setReason] = useState('Customer requested');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const handleCancelVisit = () => {
    // TODO: Wire to cancel visit mutation once API is available
    onConfirmCancel?.();
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <ReusableModal title="" open={open} onOpenChange={(val) => !val && onClose()} maxWidth="sm:max-w-[400px]">
        <div className="flex flex-col items-center justify-center py-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#FDEEEC', color: '#D6493C' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="text-base font-semibold mb-1 text-center" style={{ color: '#16171A' }}>Visit cancelled</div>
          <div className="text-sm text-center mb-6" style={{ color: '#6B6D75' }}>
            The visit for {visit.customer} has been cancelled.
          </div>
          <button onClick={onClose} className="w-full text-sm font-medium rounded-lg h-10 cursor-pointer" style={{ backgroundColor: '#1668D6', color: '#fff' }}>
            Done
          </button>
        </div>
      </ReusableModal>
    );
  }

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button
        onClick={onClose}
        className="text-sm font-medium px-4 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}
      >
        Keep visit
      </button>
      <button
        onClick={handleCancelVisit}
        className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer text-white"
        style={{ height: 40, backgroundColor: '#D6493C' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C13B2F')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#D6493C')}
      >
        Cancel visit
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Cancel this visit?"
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[420px]"
      footer={footer}
    >
      <div className="-mx-5 -mt-3 space-y-4">
        {/* Header Details */}
        <div className="px-5">
          <div className="text-sm" style={{ color: '#9A9CA3' }}>
            {visit.customer} · {visit.pool}
          </div>
          <div className="text-sm" style={{ color: '#9A9CA3' }}>
            Today, {visit.time} · {techName}
          </div>
        </div>

        <div className="px-5 space-y-4">
          {/* Informational text */}
          <p className="text-sm leading-relaxed" style={{ color: '#3A3B40' }}>
            This visit will be removed from {techName}'s schedule. The customer will be notified.
          </p>

          {/* Cancel Reason Radio Options */}
          <div>
            <label className="block text-sm font-medium mb-2.5" style={{ color: '#16171A' }}>
              Why is it being cancelled?
            </label>
            <div className="space-y-2.5">
              {CANCEL_REASONS.map((r) => (
                <label key={r} className="flex items-center gap-2.5 cursor-pointer text-sm" style={{ color: '#3A3B40' }}>
                  <input
                    type="radio"
                    name="cancelReason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Notes Input */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#6B6D75' }}>
              Notes <span className="font-normal text-xs" style={{ color: '#9A9CA3' }}>(optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional context..."
              className="w-full px-3 text-sm rounded-lg"
              style={{
                height: 40,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E8E8E4',
                color: '#16171A',
                outline: 'none',
              }}
            />
          </div>
        </div>
      </div>
    </ReusableModal>
  );
}

