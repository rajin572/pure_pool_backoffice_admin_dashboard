import { TWarrantyStatus, WARRANTY_STATUS_LABEL } from '@/types';

const STATUS_STYLE: Record<TWarrantyStatus, string> = {
  OPEN: 'bg-[#EEF4FD] text-[#1668D6]',
  IN_REVIEW: 'bg-[#FEF6E7] text-[#C77A0A]',
  APPROVED: 'bg-[#E8F8F0] text-[#0F9F6E]',
  REJECTED: 'bg-[#FDEDED] text-[#D6493C]',
  RESOLVED: 'bg-[#F4F4F2] text-[#3A3B40]',
};

export function WarrantyStatusTag({ status }: { status: TWarrantyStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_STYLE[status] ?? STATUS_STYLE.OPEN}`}>
      {WARRANTY_STATUS_LABEL[status] ?? status}
    </span>
  );
}

const dateOf = (iso?: string) => (iso ? new Date(iso).toLocaleDateString() : '');

/** In warranty until <date> / Warranty expired <date> / Warranty unknown. */
export function WarrantyBadge({ withinWarranty, warrantyEndsAt }: { withinWarranty: boolean | null | undefined; warrantyEndsAt?: string }) {
  const date = dateOf(warrantyEndsAt);
  if (withinWarranty === true) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F8F0] text-[#0F9F6E] whitespace-nowrap">
        In warranty until {date}
      </span>
    );
  }
  if (withinWarranty === false) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDEDED] text-[#D6493C] whitespace-nowrap">
        Warranty expired {date}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75] whitespace-nowrap">
      Warranty unknown
    </span>
  );
}

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: 'Customer',
  TECHNICIAN: 'Technician',
  ADMIN: 'Office',
  MANAGER: 'Office',
  BACK_OFFICE: 'Office',
};
export const roleLabel = (role?: string) => (role ? ROLE_LABEL[role] ?? role : '');

/** The backend `error.message` of a failed RTK Query call. */
export const apiErrorMessage = (error: unknown, fallback: string) =>
  (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message || fallback;
