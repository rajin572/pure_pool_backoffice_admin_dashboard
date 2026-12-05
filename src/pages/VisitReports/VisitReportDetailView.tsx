import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { ChevronLeft, Check, X, Lock, CornerUpLeft, AlertTriangle, Camera } from 'lucide-react';
import WaterReadingsTable from '@/Components/VisitReports/WaterReadingsTable';
import SendBackSection, { SendBackFormData } from '@/Components/VisitReports/SendBackSection';
import { TReturnIssue } from '@/types';
import { nameOf } from '@/Components/Schedule/visitHelpers';
import Container from '@/Components/ui/CustomUi/Container';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import { useGetVisitReportByIdQuery, useReviewVisitReportMutation } from '@/redux/features/visitReports/visitReportsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { downloadPdf } from '@/utils/apiFiles';
import { toast } from 'sonner';

export default function VisitReportDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sendBackOpen, setSendBackOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const { data, isFetching, isError, error } = useGetVisitReportByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const [reviewReport, { isLoading: isReviewing }] = useReviewVisitReportMutation();
  const report = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="space-y-6">
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Visit report not found.'}
          </p>
          <button onClick={() => navigate('/admin/visit-reports')} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
            ← Back to visit reports
          </button>
        </div>
      </div>
    );
  }

  const isApproved = report.status === 'APPROVED';
  const isSentBack = report.status === 'SENT_BACK';
  const isToCheck = report.status === 'TO_CHECK';
  const warnings = report.flags || [];
  const hasWarnings = warnings.length > 0;
  const technicianName = nameOf(report.visit?.technicianId ?? report.technicianId);
  const poolRef = report.visit?.poolId;
  // the report endpoint sends `visit.customerId` as a bare id; the customer's name is on the populated pool
  const customerRef = report.visit?.customerId && typeof report.visit?.customerId === 'object' ? report.visit.customerId : poolRef && typeof poolRef === 'object' ? poolRef?.customerId : null;
  const customerName = customerRef && typeof customerRef === 'object' ? customerRef.name : '—';
  const poolName = nameOf(poolRef);

  // `GET /visit-reports/:id/pdf` (the office may download any report; the customer only an approved one).
  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadPdf(`/visit-reports/${report._id}/pdf`, { fileName: `service-report-${report._id}.pdf` });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not download the PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handleApprove = async () => {
    const res = await tryCatchWrapper(
      reviewReport,
      { params: { id: report._id }, body: { approve: true } },
      { toastLoadingMessage: 'Approving visit report...', toastSuccessMessage: 'Report approved — the customer can now see it' }
    );
    if (res?.success) setSendBackOpen(false);
  };

  const handleSendBack = async (formData: SendBackFormData) => {
    const issues: TReturnIssue[] = [
      formData.notEnoughPhotos && 'NOT_ENOUGH_PHOTOS',
      formData.readingsLookWrong && 'READINGS_WRONG',
      formData.workNotFinished && 'WORK_NOT_FINISHED',
      formData.visitTooShort && 'VISIT_TOO_SHORT',
      formData.somethingElse && 'OTHER',
    ].filter(Boolean) as TReturnIssue[];

    const res = await tryCatchWrapper(
      reviewReport,
      { params: { id: report._id }, body: { approve: false, reason: formData.message, issues } },
      { toastLoadingMessage: 'Sending back visit report...', toastSuccessMessage: 'Sent back to the technician' }
    );
    if (res?.success) setSendBackOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] pb-16">

      <Container className=" py-6 space-y-6">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/admin/visit-reports')} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer">
            <ChevronLeft className="size-4" />
            <span>Visit reports</span>
          </button>
          <span className="text-xs font-medium text-[#6B6D75] px-1">
            {report.queue.position} of {report.queue.total} in this status
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#16171A]">
                {customerName} · {poolName}
              </h1>
              {hasWarnings && isToCheck && (
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#C77A0A] mt-1.5">
                  <AlertTriangle className="size-4" />
                  <span>{warnings.length} thing{warnings.length !== 1 ? 's' : ''} to look at</span>
                </div>
              )}
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="text-sm font-medium px-3 h-9 rounded-lg bg-[#F4F4F2] text-[#3A3B40] cursor-pointer disabled:opacity-60"
              >
                {downloading ? 'Preparing PDF…' : 'Download PDF'}
              </button>
              {isToCheck && <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-semibold text-xs rounded-full px-3 py-1">Needs checking</Tag>}
              {isApproved && <Tag className="bg-[#ECFAF4] text-[#0F9F6E] font-semibold text-xs rounded-full px-3 py-1">Approved</Tag>}
              {isSentBack && <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-semibold text-xs rounded-full px-3 py-1">Sent back</Tag>}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8E8E4] text-sm text-[#6B6D75] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[#16171A]">{technicianName}</span>
            <span>·</span>
            <span>{report.visit ? new Date(report.visit.scheduledAt).toLocaleDateString() : '—'}</span>
            <span>·</span>
            <span>
              Arrived <span className="font-medium text-[#16171A]">{report.arrivedAt ? new Date(report.arrivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
            </span>
            <span>·</span>
            <span>
              Left <span className="font-medium text-[#16171A]">{report.leftAt ? new Date(report.leftAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
            </span>
            <span>·</span>
            <span>
              Time there <span className="font-medium text-[#16171A]">{report.durationMinutes != null ? `${report.durationMinutes}m` : '—'}</span>
            </span>
          </div>
        </div>

        {hasWarnings && !isApproved && (
          <div className="rounded-2xl p-5 bg-[#FEF9EE] border border-[#F7E1B5] space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#C77A0A]">
              <AlertTriangle className="size-4" />
              <span>{warnings.length} thing{warnings.length !== 1 ? 's' : ''} to look at</span>
            </div>
            <ul className="space-y-1 pl-6 text-sm text-[#C77A0A]">
              {warnings.map((w, i) => (
                <li key={i} className="list-disc">{w.message}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">Photos</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-2">Before</div>
              {report.beforePhotos.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {report.beforePhotos.map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={resolveImageUrl(p.url)} alt="Before" className="h-28 w-full object-cover rounded-xl border border-[#E8E8E4]" />
                  ))}
                </div>
              ) : (
                <div className="h-48 rounded-2xl bg-[#1E293B] border border-[#334155] flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Camera className="size-6 text-slate-400" />
                  <span className="text-xs font-medium text-slate-400">No before photos</span>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-2">After</div>
              {report.afterPhotos.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {report.afterPhotos.map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={resolveImageUrl(p.url)} alt="After" className="h-28 w-full object-cover rounded-xl border border-[#E8E8E4]" />
                  ))}
                </div>
              ) : (
                <div className="h-48 rounded-2xl bg-[#281C28] border border-[#3E2D3E] flex flex-col items-center justify-center text-rose-300/60 gap-2">
                  <Camera className="size-6 text-rose-300/60" />
                  <span className="text-xs font-medium text-rose-300/60">No after photos</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <WaterReadingsTable readings={report.readingsTable} />

        <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-xs overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E8E8E4]">
            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">Work done</div>
              <div className="space-y-2.5">
                {report.checklist.length > 0 ? (
                  report.checklist.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm">
                      {item.done ? (
                        <>
                          <Check className="size-4 text-[#0F9F6E] shrink-0 stroke-[2.5]" />
                          <span className="text-[#16171A] font-medium">{item.task}</span>
                        </>
                      ) : (
                        <>
                          <X className="size-4 text-[#9A9CA3] shrink-0 stroke-[2.5]" />
                          <span className="text-[#9A9CA3] line-through">{item.task}</span>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  <span className="text-sm text-[#6B6D75]">None</span>
                )}
              </div>
            </div>

            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">Chemicals added</div>
              {report.chemicals.length > 0 ? (
                <div className="space-y-2">
                  {report.chemicals.map((chem, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-[#16171A] font-medium">
                        {chem.name}
                        {chem.excessReviewStatus === 'PENDING_REVIEW' && <span className="text-[#C77A0A] text-xs ml-1">(excess, pending review)</span>}
                      </span>
                      <span className="text-[#16171A] font-semibold">{chem.quantity} {chem.unit}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-[#6B6D75]">None</span>
              )}
            </div>

            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">Parts replaced</div>
              {report.parts.length > 0 ? (
                <div className="space-y-2">
                  {report.parts.map((part, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-[#16171A] font-medium">{part.name}</span>
                      <span className="text-[#6B6D75]">{part.quantity} {part.unit}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-[#6B6D75]">None</span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-3">What the customer sees</div>
            <p className="text-sm text-[#16171A] leading-relaxed">{report.customerNotes || 'No note for customer.'}</p>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mt-5 mb-2">Recommendation</div>
            <p className="text-sm text-[#16171A] leading-relaxed">{report.recommendation || 'No recommendation.'}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-3">
              <span>Note to the office</span>
              <Lock className="size-3.5 text-[#9A9CA3]" />
            </div>
            <p className="text-sm text-[#16171A] leading-relaxed">{report.internalNotes || 'No office note.'}</p>
          </div>
        </div>

        {isApproved && (
          <div className="bg-[#ECFAF4] border border-[#B6EDD8] rounded-2xl p-4 flex items-center gap-3 text-[#0F9F6E] shadow-xs">
            <Check className="size-5 shrink-0 stroke-[2.5]" />
            <span className="text-sm font-medium">Approved — {customerName} can now see this visit report.</span>
          </div>
        )}

        {isSentBack && (
          <div className="bg-[#FEF9EE] border border-[#F7E1B5] rounded-2xl p-4 flex items-center gap-3 text-[#C77A0A] shadow-xs">
            <CornerUpLeft className="size-5 shrink-0 stroke-[2.5]" />
            <span className="text-sm font-medium">Sent back to {technicianName} for corrections{report.returnReason ? `: ${report.returnReason}` : '.'}</span>
          </div>
        )}

        {isToCheck && (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <Button type="button" onClick={handleApprove} disabled={isReviewing} className="px-6 py-2.5 h-auto text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs cursor-pointer">
                {isReviewing ? 'Approving...' : 'Approve'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSendBackOpen((prev) => !prev)}
                disabled={isReviewing}
                className="px-5 py-2.5 h-auto text-sm font-medium bg-[#F4F4F2] hover:bg-[#E8E8E4] border-[#E8E8E4] text-[#16171A] rounded-xl cursor-pointer"
              >
                Send back
              </Button>
            </div>

            {sendBackOpen && <SendBackSection technicianName={technicianName} onCancel={() => setSendBackOpen(false)} onSubmit={handleSendBack} />}
          </div>
        )}
      </Container>
    </div>
  );
}
