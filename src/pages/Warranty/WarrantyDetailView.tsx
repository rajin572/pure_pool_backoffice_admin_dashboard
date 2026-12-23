import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';
import { useGetWarrantyClaimByIdQuery, useUpdateWarrantyClaimMutation } from '@/redux/features/warranty/warrantyApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { formetDateAndTime } from '@/utils/dateFormet';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import { IWarrantyClaimDetail, IWarrantyEvent, WARRANTY_STATUS_LABEL } from '@/types';
import ClaimDecisionModal, { TClaimDecision } from '@/Components/Warranty/ClaimDecisionModal';
import LinkVisitModal from '@/Components/Warranty/LinkVisitModal';
import { WarrantyBadge, WarrantyStatusTag, apiErrorMessage, roleLabel } from '@/Components/Warranty/warrantyHelpers';

const labelCls = 'text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block';
const dateOnly = (iso?: string) => (iso ? new Date(iso).toLocaleDateString() : '—');

function Field({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <span className={labelCls}>{title}</span>
      <div className="text-sm text-[#16171A]">{children}</div>
    </div>
  );
}

const eventTitle = (e: IWarrantyEvent) =>
  e.type === 'OPENED' ? 'Claim opened' : e.type === 'NOTE' ? 'Note added' : `Status: ${WARRANTY_STATUS_LABEL[e.status] ?? e.status}`;

export default function WarrantyDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // currentData: empty while another claim loads (never the previous one); kept while this one refetches.
  const { currentData, isFetching, isError, error } = useGetWarrantyClaimByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const claim = currentData?.data;
  const [update, { isLoading: isUpdating }] = useUpdateWarrantyClaimMutation();
  const [decision, setDecision] = useState<TClaimDecision | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [noteText, setNoteText] = useState('');

  if (isFetching && !claim) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !claim) {
    return (
      <Container className="py-20 text-center">
        <p className="text-[#6B6D75] text-base mb-4">{apiErrorMessage(error, 'Warranty claim not found.')}</p>
        <button type="button" onClick={() => navigate('/admin/warranty')} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
          ← Back to warranty
        </button>
      </Container>
    );
  }

  const setStatus = (status: 'IN_REVIEW', done: string) =>
    tryCatchWrapper(update, { params: { id: claim._id }, body: { status } }, { toastLoadingMessage: 'Saving...', toastSuccessMessage: done });

  const addNote = async () => {
    if (!noteText.trim()) return;
    const res = await tryCatchWrapper(
      update,
      { params: { id: claim._id }, body: { note: noteText.trim() } },
      { toastLoadingMessage: 'Saving note...', toastSuccessMessage: 'Note added' },
    );
    if (res?.success) setNoteText('');
  };

  return (
    <Container className="py-6 space-y-6">
      <ClaimBody
        claim={claim}
        onBack={() => navigate('/admin/warranty')}
        actions={
          <div className="space-y-2.5">
            {claim.status === 'OPEN' && (
              <button
                disabled={isUpdating}
                onClick={() => setStatus('IN_REVIEW', 'Review started')}
                className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-white bg-[#1668D6] hover:bg-[#0F52AC] transition-colors cursor-pointer text-center disabled:opacity-60"
              >
                Start review
              </button>
            )}
            {claim.status === 'REJECTED' && (
              <button
                disabled={isUpdating}
                onClick={() => setStatus('IN_REVIEW', 'Claim reopened for review')}
                className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-white bg-[#1668D6] hover:bg-[#0F52AC] transition-colors cursor-pointer text-center disabled:opacity-60"
              >
                Reopen review
              </button>
            )}
            {['OPEN', 'IN_REVIEW'].includes(claim.status) && (
              <button
                onClick={() => setDecision('APPROVED')}
                className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-[#0F9F6E] bg-[#E8F8F0] hover:bg-[#D6F1E4] transition-colors cursor-pointer text-center"
              >
                Approve
              </button>
            )}
            {claim.status === 'APPROVED' && (
              <button
                onClick={() => setDecision('RESOLVED')}
                className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-white bg-[#1668D6] hover:bg-[#0F52AC] transition-colors cursor-pointer text-center"
              >
                Mark resolved
              </button>
            )}
            {['OPEN', 'IN_REVIEW', 'APPROVED'].includes(claim.status) && (
              <button
                onClick={() => setDecision('REJECTED')}
                className="w-full py-2 px-3 rounded-lg text-sm font-medium text-[#D6493C] bg-[#FDEDED] hover:bg-[#FCD8D8] transition-colors cursor-pointer text-center"
              >
                Not covered
              </button>
            )}
            {claim.status === 'RESOLVED' && <p className="text-xs text-[#6B6D75]">This claim is resolved and needs no further action.</p>}
          </div>
        }
        noteBox={
          <div className="space-y-2">
            <span className={labelCls}>ADD A NOTE</span>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Internal note for the history"
              className="w-full rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm outline-none focus:border-[#1668D6] resize-y"
            />
            <button
              onClick={addNote}
              disabled={!noteText.trim() || isUpdating}
              className="w-full py-2 px-3 rounded-lg text-sm font-medium text-[#16171A] bg-[#F4F4F2] hover:bg-[#EAEAE8] transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add note
            </button>
          </div>
        }
        onLinkVisit={() => setLinkOpen(true)}
      />

      {decision && <ClaimDecisionModal claimId={claim._id} decision={decision} currentResolution={claim.resolution} onClose={() => setDecision(null)} />}
      {linkOpen && claim.poolId && (
        <LinkVisitModal claimId={claim._id} poolId={claim.poolId._id} currentVisitId={claim.visitId?._id} onClose={() => setLinkOpen(false)} />
      )}
    </Container>
  );
}

function ClaimBody({
  claim,
  onBack,
  actions,
  noteBox,
  onLinkVisit,
}: {
  claim: IWarrantyClaimDetail;
  onBack: () => void;
  actions: React.ReactNode;
  noteBox: React.ReactNode;
  onLinkVisit: () => void;
}) {
  const machine = claim.equipmentId;
  const address = [claim.poolId?.propertyId?.address, claim.poolId?.propertyId?.city].filter(Boolean).join(', ');
  const visit = claim.visitId;
  const visitTech = visit && typeof visit.technicianId === 'object' && visit.technicianId ? visit.technicianId.name : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <button onClick={onBack} className="font-medium text-[#1668D6] hover:underline cursor-pointer">
          ← Warranty
        </button>
        <span className="text-[#D6D6D0]">/</span>
        <span className="text-[#9A9CA3]" translate="no">{claim.number}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-6 items-start">
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden shadow-xs">
            <div className="px-6 py-5 border-b border-[#E8E8E4] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#16171A]" translate="no">{claim.machine}</h2>
                <div className="text-sm text-[#9A9CA3] mt-1" translate="no">
                  {claim.number} · {claim.customerId?.name || '—'} · {claim.poolId?.name || '—'}
                </div>
              </div>
              <WarrantyStatusTag status={claim.status} />
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field title="MACHINE">
                  <span translate="no">{claim.machine}</span>
                </Field>
                <Field title="WARRANTY">
                  <WarrantyBadge withinWarranty={claim.withinWarranty} warrantyEndsAt={claim.warrantyEndsAt} />
                </Field>
                <Field title="MODEL">
                  <span translate="no">{claim.model || '—'}</span>
                </Field>
                <Field title="SERIAL NUMBER">
                  <span translate="no">{claim.serialNumber || '—'}</span>
                </Field>
                <Field title="INSTALLED">{dateOnly(claim.installedAt)}</Field>
                <Field title="WARRANTY ENDS">{dateOnly(claim.warrantyEndsAt)}</Field>
                {machine && (
                  <Field title="MACHINE STATUS">
                    <span className="capitalize">{machine.status.toLowerCase().replace('_', ' ')}</span>
                    {machine.condition ? <span className="text-[#6B6D75]"> · condition {machine.condition.toLowerCase()}</span> : null}
                  </Field>
                )}
                <Field title="OPENED BY">
                  <span translate="no">{claim.openedBy?.name || '—'}</span>
                  <span className="text-[#6B6D75]"> · {roleLabel(claim.openedByRole || claim.openedBy?.role)} · {formetDateAndTime(claim.createdAt)}</span>
                </Field>
              </div>

              <div>
                <span className={labelCls}>WHAT HAPPENED</span>
                <div className="p-4 rounded-xl bg-[#F4F4F2] text-[#3A3B40] text-sm leading-relaxed whitespace-pre-wrap" translate="no">
                  {claim.description}
                </div>
              </div>

              {claim.photos?.length > 0 && (
                <div>
                  <span className={labelCls}>PHOTOS</span>
                  <div className="flex flex-wrap gap-3">
                    {claim.photos.map((photo, i) => (
                      <a
                        key={photo}
                        href={resolveImageUrl(photo)}
                        target="_blank"
                        rel="noreferrer"
                        title="Open full size"
                        className="w-[110px] h-[84px] rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] overflow-hidden hover:opacity-80 transition-opacity"
                      >
                        <img src={resolveImageUrl(photo)} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {claim.resolution && (
                <div>
                  <span className={labelCls}>HOW IT WAS RESOLVED{claim.resolvedAt ? ` · ${dateOnly(claim.resolvedAt)}` : ''}</span>
                  <div className="p-4 rounded-xl bg-[#E8F8F0] text-[#1A1A1E] text-sm leading-relaxed whitespace-pre-wrap" translate="no">
                    {claim.resolution}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E8E8E4] p-6 shadow-xs">
            <h3 className="text-base font-semibold text-[#16171A] mb-4">History</h3>
            {claim.events?.length ? (
              <ol className="space-y-5">
                {claim.events.map((e, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${e.type === 'NOTE' ? 'bg-[#D0D5DD]' : 'bg-[#1668D6]'}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#16171A]">{eventTitle(e)}</p>
                      <p className="text-xs text-[#6B6D75] mt-0.5">
                        {formetDateAndTime(e.at)}
                        {e.by?.name ? (
                          <>
                            {' · '}
                            <span translate="no">{e.by.name}</span> ({roleLabel(e.by.role)})
                          </>
                        ) : null}
                      </p>
                      {e.note && (
                        <p className="text-sm text-[#3A3B40] mt-1.5 whitespace-pre-wrap" translate="no">
                          {e.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-[#6B6D75]">No history yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E8E4] p-6 space-y-5 shadow-xs">
          <div>
            <span className={labelCls}>STATUS</span>
            <WarrantyStatusTag status={claim.status} />
          </div>

          <div className="border-t border-[#E8E8E4]" />
          {actions}

          <div className="border-t border-[#E8E8E4]" />
          {noteBox}

          <div className="border-t border-[#E8E8E4]" />
          <div className="space-y-1.5">
            <span className={labelCls}>CUSTOMER</span>
            {claim.customerId ? (
              <div className="text-sm text-[#16171A]">
                <Link to={`/admin/customers/${claim.customerId._id}`} className="font-medium text-[#1668D6] hover:underline" translate="no">
                  {claim.customerId.name}
                </Link>
                {claim.customerId.phone && (
                  <div>
                    <a href={`tel:${claim.customerId.phone}`} className="text-[#6B6D75] hover:underline" translate="no">{claim.customerId.phone}</a>
                  </div>
                )}
                {claim.customerId.email && (
                  <div>
                    <a href={`mailto:${claim.customerId.email}`} className="text-[#6B6D75] hover:underline break-all" translate="no">{claim.customerId.email}</a>
                  </div>
                )}
              </div>
            ) : (
              <span className="text-sm text-[#6B6D75]">—</span>
            )}
            <div className="text-xs text-[#6B6D75] pt-1" translate="no">
              {claim.poolId?.name || '—'}
              {address ? ` · ${address}` : ''}
            </div>
          </div>

          <div className="border-t border-[#E8E8E4]" />
          <div className="space-y-1.5">
            <span className={labelCls}>LINKED VISIT</span>
            {visit ? (
              <div className="text-sm text-[#16171A]">
                {new Date(visit.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                <div className="text-xs text-[#6B6D75]">
                  <span className="capitalize">{visit.status.toLowerCase().replace('_', ' ')}</span>
                  {visitTech ? <> · <span translate="no">{visitTech}</span></> : null}
                </div>
                <Link to="/admin/schedule" className="text-xs text-[#1668D6] hover:underline">Open schedule</Link>
              </div>
            ) : (
              <span className="text-sm text-[#6B6D75]">No visit linked.</span>
            )}
            {claim.poolId && (
              <button onClick={onLinkVisit} className="block text-xs font-medium text-[#1668D6] hover:underline cursor-pointer">
                {visit ? 'Change visit' : 'Link a visit'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
