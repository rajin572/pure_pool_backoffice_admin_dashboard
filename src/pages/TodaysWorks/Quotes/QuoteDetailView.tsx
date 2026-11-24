import { useParams, useNavigate } from 'react-router-dom';
import { useGetQuoteByIdQuery, useReviseQuoteMutation } from '@/redux/features/quotes/quotesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { QuotePricingView } from '@/Components/Quotes/QuotePricingView';
import { SentQuoteView } from '@/Components/Quotes/SentQuoteView';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';

export default function QuoteDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isFetching, isError, error } = useGetQuoteByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [reviseQuote] = useReviseQuoteMutation();
  const quote = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !quote) {
    return (
      <>
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Quote not found.'}
          </p>
          <button onClick={() => navigate('/admin/quotes')} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
            ← Back to quotes
          </button>
        </div>
      </>
    );
  }

  const handleChangeAndResend = async () => {
    await tryCatchWrapper(reviseQuote, { params: { id: quote._id } }, { toastLoadingMessage: 'Reopening for edits...' });
  };

  const isPricing = ['TO_PRICE', 'DRAFT'].includes(quote.status);

  return (
    <>

      <Container className="py-10">
        {isPricing ? (
          <QuotePricingView quote={quote} onBack={() => navigate('/admin/quotes')} />
        ) : (
          <SentQuoteView quote={quote} onBack={() => navigate('/admin/quotes')} onChangeAndResend={handleChangeAndResend} />
        )}
      </Container>
    </>
  );
}
