import type { IInvoice } from '@/types';

/** What an invoice is for, as shown in lists and on the invoice page. */
export const invoiceWhatFor = (inv: Pick<IInvoice, 'kind' | 'whatFor'>) =>
  inv.kind === 'INSTALMENT' ? 'PLAN INSTALMENT' : String(inv.whatFor ?? '').replace(/_/g, ' ');

/** "Payment 2 of 6" for an invoice of a plan paid in instalments. */
export const invoicePaymentLabel = (inv: Pick<IInvoice, 'instalmentNumber' | 'instalmentCount'>) =>
  inv.instalmentNumber ? `Payment ${inv.instalmentNumber}${inv.instalmentCount ? ` of ${inv.instalmentCount}` : ''}` : '';
