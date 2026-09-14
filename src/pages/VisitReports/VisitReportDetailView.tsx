import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  Camera,
  Check,
  X,
  Lock,
  CornerUpLeft,
  AlertTriangle,
} from 'lucide-react';
import WaterReadingsTable from '@/Components/VisitReports/WaterReadingsTable';
import SendBackSection, { SendBackFormData } from '@/Components/VisitReports/SendBackSection';
import { DUMMY_VISIT_REPORTS } from '@/Components/VisitReports/data';
import { IVisitReportItem } from '@/types';
import Container from '@/Components/ui/CustomUi/Container';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetVisitReportByIdQuery,
  useApproveVisitReportMutation,
  useSendBackVisitReportMutation,
  useDeleteVisitReportMutation,
} from '@/redux/features/visitReports/visitReportsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function VisitReportDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to useGetVisitReportByIdQuery once the endpoint exists:
  /*
  const { data, isFetching } = useGetVisitReportByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [approveVisitReport] = useApproveVisitReportMutation();
  const [sendBackVisitReport] = useSendBackVisitReportMutation();
  const [deleteVisitReport] = useDeleteVisitReportMutation();
  const report = data?.data;
  */

  const isFetching = false;

  // Find report in dummy data matching id, or default to report 1 (Miramar Hotel)
  const currentReportIndex = DUMMY_VISIT_REPORTS.findIndex((r) => String(r.id) === String(id));
  const fallbackIndex = currentReportIndex !== -1 ? currentReportIndex : 0;
  const initialReport: IVisitReportItem = DUMMY_VISIT_REPORTS[fallbackIndex] || DUMMY_VISIT_REPORTS[0];

  // Local interactive state for design-only preview
  const [report, setReport] = useState<IVisitReportItem>(initialReport);
  const [sendBackOpen, setSendBackOpen] = useState(false);

  // Pager helpers
  const totalReports = DUMMY_VISIT_REPORTS.length;
  const currentIndex = fallbackIndex + 1;

  const handlePrev = () => {
    if (fallbackIndex > 0) {
      const prevId = DUMMY_VISIT_REPORTS[fallbackIndex - 1].id;
      navigate(`/admin/visit-reports/${prevId}`);
      setReport(DUMMY_VISIT_REPORTS[fallbackIndex - 1]);
      setSendBackOpen(false);
    }
  };

  const handleNext = () => {
    if (fallbackIndex < totalReports - 1) {
      const nextId = DUMMY_VISIT_REPORTS[fallbackIndex + 1].id;
      navigate(`/admin/visit-reports/${nextId}`);
      setReport(DUMMY_VISIT_REPORTS[fallbackIndex + 1]);
      setSendBackOpen(false);
    }
  };

  const handleApprove = async () => {
    // TODO: wire to useApproveVisitReportMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      approveVisitReport,
      { params: { id: report.id } },
      { toastLoadingMessage: 'Approving visit report...' }
    );
    if (res?.success) {
      setReport((prev) => ({ ...prev, status: 'Approved' }));
    }
    */

    setReport((prev) => ({ ...prev, status: 'Approved' }));
    setSendBackOpen(false);
  };

  const handleSendBack = async (_formData: SendBackFormData) => {
    // TODO: wire to useSendBackVisitReportMutation once the endpoint exists:
    /*
    const reasons = [
      formData.notEnoughPhotos && 'Not enough photos',
      formData.readingsLookWrong && 'Readings look wrong',
      formData.workNotFinished && 'Work not finished',
      formData.visitTooShort && 'Visit too short',
      formData.somethingElse && 'Something else',
    ].filter(Boolean) as string[];

    const res = await tryCatchWrapper(
      sendBackVisitReport,
      {
        body: {
          id: report.id,
          reasons,
          message: formData.message,
        },
      },
      { toastLoadingMessage: 'Sending back visit report...' }
    );
    if (res?.success) {
      setReport((prev) => ({ ...prev, status: 'Sent back' }));
      setSendBackOpen(false);
    }
    */

    setReport((prev) => ({ ...prev, status: 'Sent back' }));
    setSendBackOpen(false);
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <EmergencyBanner viewHref="/admin/emergency/1" />
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">Visit report not found.</p>
          <button
            onClick={() => navigate('/admin/visit-reports')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to visit reports
          </button>
        </div>
      </div>
    );
  }

  const isApproved = report.status === 'Approved';
  const isSentBack = report.status === 'Sent back';
  const isToCheck = report.status === 'To check';
  const hasWarnings = report.warnings && report.warnings.length > 0;

  return (
    <div className="min-h-screen bg-[#FBFBFA] pb-16">
      {/* Top Emergency Banner matching design */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <Container className=" py-6 space-y-6">
        {/* Navigation Breadcrumb and Pager */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/admin/visit-reports')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Visit reports</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={fallbackIndex === 0}
              className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-[#6B6D75] hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Previous report"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <span className="text-xs font-medium text-[#6B6D75] px-1">
              {currentIndex} / {totalReports}
            </span>
            <button
              type="button"
              onClick={handleNext}
              disabled={fallbackIndex === totalReports - 1}
              className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-[#6B6D75] hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Next report"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* 1. Header Card */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#16171A]">
                {report.customer} · {report.pool}
              </h1>

              {hasWarnings && isToCheck && (
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#C77A0A] mt-1.5">
                  <AlertTriangle className="size-4" />
                  <span>2 things to look at</span>
                </div>
              )}
            </div>

            <div>
              {isToCheck && (
                <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-semibold text-xs rounded-full px-3 py-1">
                  Needs checking
                </Tag>
              )}
              {isApproved && (
                <Tag className="bg-[#ECFAF4] text-[#0F9F6E] font-semibold text-xs rounded-full px-3 py-1">
                  Approved
                </Tag>
              )}
              {isSentBack && (
                <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-semibold text-xs rounded-full px-3 py-1">
                  Sent back
                </Tag>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8E8E4] text-sm text-[#6B6D75] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[#16171A]">{report.technician}</span>
            <span>·</span>
            <span>{report.date}</span>
            <span>·</span>
            <span>
              Arrived <span className="font-medium text-[#16171A]">{report.arrivedAt || '—'}</span>
            </span>
            <span>·</span>
            <span>
              Left <span className="font-medium text-[#16171A]">{report.leftAt || '—'}</span>
            </span>
            <span>·</span>
            <span>
              Time there <span className="font-medium text-[#16171A]">{report.duration}</span>
            </span>
          </div>
        </div>

        {/* 2. Things to look at Warning Box (if warnings exist and not approved) */}
        {hasWarnings && !isApproved && (
          <div className="rounded-2xl p-5 bg-[#FEF9EE] border border-[#F7E1B5] space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#C77A0A]">
              <AlertTriangle className="size-4" />
              <span>2 things to look at</span>
            </div>
            <ul className="space-y-1 pl-6 text-sm text-[#C77A0A]">
              {report.warnings?.map((warn, i) => (
                <li key={i} className="list-disc">
                  {warn}
                </li>
              ))}
              {report.id === '10' && (
                <li className="list-disc">pH too low — 7.1, should be 7.2 to 7.6</li>
              )}
            </ul>
          </div>
        )}

        {/* 3. Photos Card */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
            Photos
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-2">
                Before
              </div>
              <div className="h-48 sm:h-56 rounded-2xl bg-[#1E293B] border border-[#334155] flex flex-col items-center justify-center text-slate-400 gap-2 cursor-pointer hover:bg-[#243247] transition-colors">
                <Camera className="size-6 text-slate-400" />
                <span className="text-xs font-medium text-slate-400">Before</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-2">
                After
              </div>
              <div className="h-48 sm:h-56 rounded-2xl bg-[#281C28] border border-[#3E2D3E] flex flex-col items-center justify-center text-rose-300/60 gap-2 cursor-pointer hover:bg-[#322332] transition-colors">
                <Camera className="size-6 text-rose-300/60" />
                <span className="text-xs font-medium text-rose-300/60">After</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Water Readings Card */}
        <WaterReadingsTable readings={report.readings} />

        {/* 5. 3-Column Card: Work Done | Chemicals Added | Parts Replaced */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-xs overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E8E8E4]">
            {/* Column 1: Work Done */}
            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
                Work done
              </div>
              <div className="space-y-2.5">
                {report.workDone && report.workDone.length > 0 ? (
                  report.workDone.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm">
                      {item.completed ? (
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

            {/* Column 2: Chemicals Added */}
            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
                Chemicals added
              </div>
              {report.chemicalsAdded && report.chemicalsAdded.length > 0 ? (
                <div className="space-y-2">
                  {report.chemicalsAdded.map((chem, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-[#16171A] font-medium">{chem.name}</span>
                      <span className="text-[#16171A] font-semibold">{chem.amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-[#6B6D75]">None</span>
              )}
            </div>

            {/* Column 3: Parts Replaced */}
            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
                Parts replaced
              </div>
              {report.partsReplaced && report.partsReplaced.length > 0 ? (
                <div className="space-y-2">
                  {report.partsReplaced.map((part, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-[#16171A] font-medium">{part.name}</span>
                      {part.amount && <span className="text-[#6B6D75]">{part.amount}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-[#6B6D75]">None</span>
              )}
            </div>
          </div>
        </div>

        {/* 6. Customer & Office Notes (2 Cards side by side) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-3">
              What the customer sees
            </div>
            <p className="text-sm text-[#16171A] leading-relaxed">
              {report.customerNote || '“No note for customer.”'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-3">
              <span>Note to the office</span>
              <Lock className="size-3.5 text-[#9A9CA3]" />
            </div>
            <p className="text-sm text-[#16171A] leading-relaxed">
              {report.officeNote || '“No office note.”'}
            </p>
          </div>
        </div>

        {/* 7. Bottom Actions & Feedback Banners */}
        {isApproved && (
          <div className="bg-[#ECFAF4] border border-[#B6EDD8] rounded-2xl p-4 flex items-center gap-3 text-[#0F9F6E] shadow-xs">
            <Check className="size-5 shrink-0 stroke-[2.5]" />
            <span className="text-sm font-medium">
              Approved — {report.customer} can now see this visit report.
            </span>
          </div>
        )}

        {isSentBack && (
          <div className="bg-[#FEF9EE] border border-[#F7E1B5] rounded-2xl p-4 flex items-center gap-3 text-[#C77A0A] shadow-xs">
            <CornerUpLeft className="size-5 shrink-0 stroke-[2.5]" />
            <span className="text-sm font-medium">
              Sent back to {report.technician} for corrections.
            </span>
          </div>
        )}

        {isToCheck && (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={handleApprove}
                className="px-6 py-2.5 h-auto text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs cursor-pointer"
              >
                Approve
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setSendBackOpen((prev) => !prev)}
                className="px-5 py-2.5 h-auto text-sm font-medium bg-[#F4F4F2] hover:bg-[#E8E8E4] border-[#E8E8E4] text-[#16171A] rounded-xl cursor-pointer"
              >
                Send back
              </Button>
            </div>

            {/* Inline Send Back Form matching Pure Pool Backoffice-3.png */}
            {sendBackOpen && (
              <SendBackSection
                technicianName={report.technician}
                onCancel={() => setSendBackOpen(false)}
                onSubmit={handleSendBack}
              />
            )}
          </div>
        )}
      </Container>
    </div>
  );
}

