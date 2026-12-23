import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';
import { Button } from '@/Components/ui/button';
import { Check, Pencil } from 'lucide-react';
import { useGetContractByIdQuery } from '@/redux/features/contracts/contractsApi';
import { downloadPdf } from '@/utils/apiFiles';
import { toast } from 'sonner';
import EditContractModal from '@/Components/Contracts/EditContractModal';
import CreateRenewalModal from '@/Components/Contracts/CreateRenewalModal';
import { IContract, IContractInstalment } from '@/types';
import { euro } from '@/utils/instalments';

/** Where one payment of a contract in instalments stands, from its invoice. */
function instalmentStatus(i: IContractInstalment): { label: string; className: string } {
  const inv = i.invoiceId && typeof i.invoiceId === 'object' ? i.invoiceId : null;
  if (!inv) return { label: 'Upcoming', className: 'bg-[#F2F4F7] text-[#344054]' };
  if (inv.status === 'PAID') return { label: 'Paid', className: 'bg-[#EDFDF5] text-[#027A48]' };
  if (inv.status === 'VOID') return { label: 'Invoice voided', className: 'bg-[#F2F4F7] text-[#344054]' };
  const due = inv.dueAt ?? i.dueAt;
  if (inv.status === 'ISSUED' && due && new Date(due) < new Date()) return { label: 'Overdue', className: 'bg-[#FDECEC] text-[#D6493C]' };
  return {
    label: due ? `Invoiced, due ${new Date(due).toLocaleDateString()}` : 'Invoiced',
    className: 'bg-[#FEF6EE] text-[#B54708]',
  };
}

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : '—');

export default function ContractDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [renewalFor, setRenewalFor] = useState<IContract | null>(null);

  const { data, isFetching, isError, error } = useGetContractByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const contract = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !contract) {
    return (
      <div className="space-y-6">
        <Container className="py-20 text-center">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Contract not found.'}
          </p>
          <button type="button" onClick={() => navigate('/admin/contracts')} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
            ← Back to Contracts
          </button>
        </Container>
      </div>
    );
  }

  const plan = contract.planId && typeof contract.planId === 'object' ? contract.planId : null;

  const handleDownloadPdf = async () => {
    try {
      await downloadPdf(`/contracts/${contract._id}/pdf`, { fileName: `${contract.number || contract._id}.pdf` });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not download the PDF');
    }
  };

  const instalments = contract.paymentPlan === 'INSTALMENTS' ? (contract.instalments ?? []) : [];
  const paidCount = instalments.filter((i) => typeof i.invoiceId === 'object' && i.invoiceId?.status === 'PAID').length;
  const canRenew = ['ACTIVE', 'EXPIRED'].includes(contract.status);

  const keyDates = [
    { label: 'Contract start', date: contract.startsAt, completed: !!contract.startsAt },
    { label: contract.signerName ? `Signed by ${contract.signerName}` : 'Signature', date: contract.signedAt, completed: !!contract.signedAt },
    { label: 'Contract end', date: contract.endsAt, completed: false },
  ];

  return (
    <>

      <Container className="space-y-6 py-6">
        <div className="flex items-center gap-2 text-sm">
          <button type="button" onClick={() => navigate('/admin/contracts')} className="text-[#1668D6] hover:underline font-medium cursor-pointer">
            ← Contracts
          </button>
          <span className="text-[#9A9CA3]">/</span>
          <span className="text-[#6B6D75]">{nameOf(contract.customerId)}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#1A1A1E]">{nameOf(contract.customerId)}</h2>
                  <p className="text-sm text-[#6B6D75] mt-1">
                    {nameOf(contract.poolId)} · {plan?.name || '—'} plan
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {contract.displayStatus === 'ENDING_SOON' ? (
                    <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">Ending soon</Tag>
                  ) : ['EXPIRED', 'CANCELLED'].includes(contract.status) ? (
                    <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">{contract.status}</Tag>
                  ) : contract.status === 'ACTIVE' ? (
                    <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">Active</Tag>
                  ) : contract.status === 'AWAITING_SIGNATURE' || contract.status === 'SIGNED' ? (
                    <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                      {contract.status === 'SIGNED' ? 'Awaiting payment' : 'Awaiting signature'}
                    </Tag>
                  ) : (
                    <Tag className="bg-[#F2F4F7] text-[#344054] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">{contract.status}</Tag>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="text-[#9A9CA3] hover:text-[#1668D6] p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Edit contract"
                  >
                    <Pencil className="size-4" />
                  </button>
                </div>
              </div>

              <div className="border-t border-[#E8E8E4] my-6" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-[#6B6D75]">Start</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.startsAt ? new Date(contract.startsAt).toLocaleDateString() : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">End</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.endsAt ? new Date(contract.endsAt).toLocaleDateString() : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">Value</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">€{contract.lockedPrice.toLocaleString()}/year</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">Visits/year</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">{contract.visitsIncluded ?? plan?.visitsPerYear ?? '—'}</p>
                </div>
              </div>
            </div>

            {instalments.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
                <h3 className="text-base font-semibold text-[#1A1A1E]">Payments</h3>
                <p className="text-xs text-[#6B6D75] mt-0.5">
                  Payment 1 is invoiced when the contract is signed. The other due dates are set when payment 1 is paid, and each one is
                  invoiced automatically a few days before it is due. Amounts include VAT.
                </p>
                <div className="border-t border-[#E8E8E4] my-5" />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[560px]">
                    <thead>
                      <tr className="text-[#6B6D75] text-xs">
                        <th className="pb-2 font-medium">Payment</th>
                        <th className="pb-2 font-medium text-right">%</th>
                        <th className="pb-2 font-medium text-right">Amount</th>
                        <th className="pb-2 font-medium pl-4">Due date</th>
                        <th className="pb-2 font-medium">Invoice</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E4]">
                      {instalments.map((i) => {
                        const inv = i.invoiceId && typeof i.invoiceId === 'object' ? i.invoiceId : null;
                        const due = i.dueAt ?? inv?.dueAt;
                        const status = instalmentStatus(i);
                        return (
                          <tr key={i.number}>
                            <td className="py-3 font-medium text-[#1A1A1E]">
                              Payment {i.number} of {instalments.length}
                            </td>
                            <td className="py-3 text-right tabular-nums text-[#6B6D75]">{i.percent} %</td>
                            <td className="py-3 text-right tabular-nums font-medium text-[#1A1A1E]">{euro(i.amount)}</td>
                            <td className="py-3 pl-4 text-[#1A1A1E]">
                              {due ? (
                                new Date(due).toLocaleDateString()
                              ) : (
                                <span className="text-[#6B6D75]">{i.number === 1 ? 'At signing' : 'Set when payment 1 is paid'}</span>
                              )}
                            </td>
                            <td className="py-3">
                              {inv ? (
                                <Link to={`/admin/invoices/${inv._id}`} className="text-[#1668D6] hover:underline" translate="no">
                                  {inv.number ?? 'Invoice'}
                                </Link>
                              ) : (
                                <span className="text-[#6B6D75]">—</span>
                              )}
                            </td>
                            <td className="py-3">
                              <Tag className={`${status.className} font-medium text-xs rounded-full px-2.5 py-0.5 border-0`}>{status.label}</Tag>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <div>
                <h3 className="text-base font-semibold text-[#1A1A1E]">What's included</h3>
                <p className="text-xs text-[#6B6D75] mt-0.5">{plan?.name || '—'} plan</p>
              </div>

              <div className="border-t border-[#E8E8E4] my-5" />

              {plan?.inclusions?.length ? (
                <div className="space-y-4">
                  {plan.inclusions.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="size-4 text-[#12B76A] shrink-0" />
                      <span className="text-sm text-[#1A1A1E]">{item}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#6B6D75]">No inclusions recorded for this plan.</p>
              )}
            </div>

            {contract.notes && (
              <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
                <h3 className="text-base font-semibold text-[#1A1A1E] mb-3">Internal notes</h3>
                <p className="text-sm text-[#6B6D75] leading-relaxed">{contract.notes}</p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#1A1A1E]">Signature status</h3>

              <div className="mt-4">
                {contract.signedAt ? (
                  <>
                    <div className="flex items-center gap-2 text-[#027A48] font-semibold text-sm">
                      <Check className="size-4 text-[#027A48]" />
                      <span>Signed</span>
                    </div>
                    <p className="text-sm text-[#1A1A1E] mt-3 font-normal">
                      {contract.signerName}
                      {contract.signerTitle ? ` (${contract.signerTitle})` : ''}
                    </p>
                    <p className="text-xs text-[#6B6D75] mt-1">On {new Date(contract.signedAt).toLocaleDateString()}</p>
                  </>
                ) : (
                  <p className="text-sm text-[#B54708] font-medium">Awaiting signature{contract.expectedSignerName ? ` from ${contract.expectedSignerName}` : ''}</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#1A1A1E]">Payment</h3>
              <p className="text-sm text-[#6B6D75] mt-2">
                Payment:{' '}
                <span className="font-medium text-[#1A1A1E]">
                  {instalments.length > 0 ? `In ${instalments.length} payments` : 'Single payment'}
                </span>
              </p>

              <div className="mt-4">
                {instalments.length > 0 ? (
                  <p className="text-sm text-[#1A1A1E]">
                    {paidCount} of {instalments.length} paid
                    <span className="block text-xs text-[#6B6D75] mt-1">See the payments table for the invoices.</span>
                  </p>
                ) : contract.invoiceId && typeof contract.invoiceId === 'object' ? (
                  <>
                    <div
                      className={`flex items-center gap-2 font-semibold text-sm ${
                        contract.invoiceId.status === 'PAID' ? 'text-[#027A48]' : 'text-[#B54708]'
                      }`}
                    >
                      {contract.invoiceId.status === 'PAID' && <Check className="size-4 text-[#027A48]" />}
                      <span>
                        {contract.invoiceId.status === 'PAID'
                          ? 'Paid'
                          : contract.invoiceId.status === 'VOID'
                            ? 'Invoice voided'
                            : 'Not paid yet'}
                      </span>
                    </div>
                    <p className="text-sm text-[#1A1A1E] mt-3 font-normal">
                      {contract.invoiceId.number ?? 'Invoice'} · €{contract.invoiceId.total.toFixed(2)}
                    </p>
                    {contract.invoiceId.dueAt && contract.invoiceId.status !== 'PAID' && (
                      <p className="text-xs text-[#6B6D75] mt-1">Due {new Date(contract.invoiceId.dueAt).toLocaleDateString()}</p>
                    )}
                    <Link to={`/admin/invoices/${contract.invoiceId._id}`} className="inline-block mt-2 text-sm text-[#1668D6] hover:underline">
                      Open invoice
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-[#6B6D75] font-normal">
                    {contract.signedAt ? 'No invoice for this contract.' : 'The invoice is issued after the customer signs.'}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#1A1A1E]">Key dates</h3>

              <div className="mt-5 space-y-5">
                {keyDates.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${item.completed ? 'bg-[#12B76A]' : 'bg-[#D0D5DD]'}`} />
                    <div>
                      <p className="text-sm font-medium text-[#1A1A1E]">{item.label}</p>
                      <p className="text-xs text-[#6B6D75] mt-0.5">{item.date ? new Date(item.date).toLocaleDateString() : '—'}</p>
                    </div>
                  </div>
                ))}
              </div>

              {contract.daysLeft != null && (
                <>
                  <div className="border-t border-[#E8E8E4] my-4" />
                  <p className="text-xs text-[#6B6D75]">{contract.daysLeft} days remaining</p>
                </>
              )}
            </div>

            {canRenew && (
              <Button
                type="button"
                onClick={() => setRenewalFor(contract)}
                className="w-full bg-[#1668D6] hover:bg-[#1255B0] text-white font-medium py-3 h-auto rounded-xl shadow-none cursor-pointer text-sm"
              >
                Create renewal
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadPdf}
              className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE6] text-[#1A1A1E] font-medium py-3 h-auto rounded-xl border border-transparent shadow-none cursor-pointer text-sm"
            >
              Download PDF
            </Button>
          </div>
        </div>
      </Container>

      <EditContractModal open={editOpen} onClose={() => setEditOpen(false)} contract={contract} />
      <CreateRenewalModal contract={renewalFor} onClose={() => setRenewalFor(null)} />
    </>
  );
}
