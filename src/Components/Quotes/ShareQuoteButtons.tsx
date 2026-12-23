import { useState } from 'react';
import { toast } from 'sonner';
import { Link2 } from 'lucide-react';
import { useShareQuoteMutation } from '@/redux/features/quotes/quotesApi';
import type { IQuote } from '@/types';

/** WhatsApp wants the number with its country code and digits only; Spanish numbers get 34. */
export const whatsappNumber = (phone?: string) => {
  const digits = (phone || '').replace(/\D/g, '').replace(/^00/, '');
  if (!digits) return '';
  return digits.length === 9 && /^[6789]/.test(digits) ? `34${digits}` : digits;
};

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
  </svg>
);

/**
 * Client document, 22 December 2026: send a quote by WhatsApp so the customer can see it before
 * signing in. The link opens the website quote page (and its PDF); accepting still needs the account.
 */
export default function ShareQuoteButtons({ quote }: { quote: IQuote }) {
  const [shareQuote, { isLoading }] = useShareQuoteMutation();
  const [link, setLink] = useState<string | null>(null);

  const getLink = async () => {
    try {
      const res = await shareQuote({ params: { id: quote._id } }).unwrap();
      setLink(res.data.url);
      return res.data;
    } catch (e) {
      const message = (e as { data?: { error?: { message?: string } } })?.data?.error?.message;
      toast.error(message || 'Could not create the quote link');
      return null;
    }
  };

  const sendWhatsApp = async () => {
    // Open the tab first (inside the click) so the browser does not block it, then point it at WhatsApp.
    const tab = window.open('', '_blank');
    const data = await getLink();
    if (!data) {
      tab?.close();
      return;
    }
    const first = (data.customerName || '').split(/\s+/)[0];
    const text =
      `Hola${first ? ` ${first}` : ''}, aquí tienes tu presupuesto${quote.number ? ` ${quote.number}` : ''} de PurePool. ` +
      `Puedes verlo y descargarlo en este enlace: ${data.url}`;
    const url = `https://wa.me/${whatsappNumber(data.customerPhone)}?text=${encodeURIComponent(text)}`;
    if (tab) {
      tab.opener = null;
      tab.location.href = url;
    } else window.location.href = url;
  };

  const copyLink = async () => {
    const data = link ? { url: link } : await getLink();
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.url);
      toast.success('Quote link copied');
    } catch {
      toast.message(data.url);
    }
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={sendWhatsApp}
        disabled={isLoading}
        className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#25D366] text-white hover:bg-[#1FB457] flex items-center justify-center gap-2"
      >
        <WhatsAppIcon />
        Send by WhatsApp
      </button>
      <button
        type="button"
        onClick={copyLink}
        disabled={isLoading}
        className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8] flex items-center justify-center gap-2"
      >
        <Link2 size={16} />
        Copy quote link
      </button>
      {link && <div className="text-xs text-[#6B6D75] break-all" translate="no">{link}</div>}
    </div>
  );
}
