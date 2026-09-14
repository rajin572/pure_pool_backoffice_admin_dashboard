import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IQuote } from '@/types';
import { getQuoteById, INITIAL_QUOTES } from '@/Components/Quotes/data';
import { QuotePricingView } from '@/Components/Quotes/QuotePricingView';
import { SentQuoteView } from '@/Components/Quotes/SentQuoteView';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetQuoteByIdQuery,
  useUpdateQuoteMutation,
  useSendReminderQuoteMutation,
  useDeleteQuoteMutation,
} from '@/redux/features/quotes/quotesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function QuoteDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to RTK Query hooks once the endpoints exist:
  /*
  const { data, isFetching } = useGetQuoteByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const [updateQuote] = useUpdateQuoteMutation();
  const [sendReminder] = useSendReminderQuoteMutation();
  const [deleteQuote] = useDeleteQuoteMutation();
  const quote = data?.data;
  */

  const isFetching = false;
  const quote = (id ? getQuoteById(id) : null) || INITIAL_QUOTES[0];
  const [isEditing, setIsEditing] = useState(false);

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

  const handleQuoteSent = async (_quoteId: number | string, _updatedData: Partial<IQuote>) => {
    // TODO: wire to useUpdateQuoteMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateQuote,
      { id: _quoteId, data: _updatedData },
      { toastLoadingMessage: 'Sending quote...', toastSuccessMessage: 'Quote sent to customer' }
    );
    */
    setIsEditing(false);
  };

  const handleQuoteCancelled = async (_quoteId: number | string) => {
    // TODO: wire to useUpdateQuoteMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateQuote,
      { id: _quoteId, data: { status: 'Turned down' } },
      { toastLoadingMessage: 'Cancelling quote...', toastSuccessMessage: 'Quote cancelled' }
    );
    */
  };

  const handleReminderSent = async (_quoteId: number | string) => {
    // TODO: wire to useSendReminderQuoteMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      sendReminder,
      _quoteId,
      { toastLoadingMessage: 'Sending reminder...', toastSuccessMessage: 'Reminder sent to customer' }
    );
    */
  };

  // TODO: wire to useDeleteQuoteMutation once the endpoint exists:
  /*
  const handleDeleteQuote = async (_quoteId: number | string) => {
    const res = await tryCatchWrapper(
      deleteQuote,
      _quoteId,
      { toastLoadingMessage: 'Deleting quote...', toastSuccessMessage: 'Quote deleted' }
    );
    if (res?.success) navigate('/admin/quotes');
  };
  */

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      {/* Quote Detail View */}
      <Container className="py-10">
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
      </Container>
    </>
  );
}

