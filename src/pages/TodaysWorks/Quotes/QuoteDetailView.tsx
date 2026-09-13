import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IQuote } from '@/types';
import { getQuoteById, updateQuoteInStore } from '@/Components/Quotes/data';
import { QuotePricingView } from '@/Components/Quotes/QuotePricingView';
import { SentQuoteView } from '@/Components/Quotes/SentQuoteView';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

// TODO: wire to useGetQuoteByIdQuery once the endpoint exists.
// import { useGetQuoteByIdQuery } from '@/redux/features/quotes/quotesApi';

export default function QuoteDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to useGetQuoteByIdQuery once the endpoint exists.
  // const { data, isFetching } = useGetQuoteByIdQuery(id as string, { skip: !id });
  const isFetching = false;

  const [quote, setQuote] = useState<IQuote | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (id) {
      const found = getQuoteById(id);
      setQuote(found ? { ...found } : null);
    }
  }, [id]);

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!quote) {
    return (
      <>
        <EmergencyBanner viewHref="/admin/emergency" />
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">Quote not found.</p>
          <button
            onClick={() => navigate('/admin/quotes')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to quotes
          </button>
        </div>
      </>
    );
  }

  const handleQuoteSent = (quoteId: number | string, updatedData: Partial<IQuote>) => {
    updateQuoteInStore(quoteId, updatedData);
    setQuote((prev) => (prev ? { ...prev, ...updatedData } : null));
    setIsEditing(false);
  };

  const handleQuoteCancelled = (quoteId: number | string) => {
    updateQuoteInStore(quoteId, { status: 'Turned down' });
    setQuote((prev) => (prev ? { ...prev, status: 'Turned down' } : null));
  };

  const handleReminderSent = (quoteId: number | string) => {
    updateQuoteInStore(quoteId, { reminderSent: true });
    setQuote((prev) => (prev ? { ...prev, reminderSent: true } : null));
  };

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      {/* Quote Detail View */}
      <div className="p-10">
        {quote.status === 'To price' || isEditing ? (
          <QuotePricingView
            quote={quote}
            onBack={() => {
              if (isEditing) {
                setIsEditing(false);
              } else {
                navigate('/admin/quotes');
              }
            }}
            onQuoteSent={handleQuoteSent}
          />
        ) : (
          <SentQuoteView
            quote={quote}
            onBack={() => navigate('/admin/quotes')}
            onChangeAndResend={() => setIsEditing(true)}
            onQuoteCancelled={handleQuoteCancelled}
            onReminderSent={handleReminderSent}
          />
        )}
      </div>
    </>
  );
}

