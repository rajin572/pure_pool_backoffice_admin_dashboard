import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Download, Plus, Upload } from 'lucide-react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import LeadDetailModal, { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/Components/Leads/LeadDetailModal';
import AddLeadModal from '@/Components/Leads/AddLeadModal';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { baseApi } from '@/redux/api/baseApi';
import { tagTypes } from '@/redux/tagTypes';
import { useAppDispatch } from '@/redux/hooks';
import { useGetLeadsQuery, useUpdateLeadMutation } from '@/redux/features/leads/leadsApi';
import { downloadFile, uploadOneFile } from '@/utils/apiFiles';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useGetStaffListQuery } from '@/redux/features/staff/staffApi';
import { formatDate } from '@/utils/dateFormet';
import { cn } from '@/lib/utils';
import type { IImportLeadsResult, ILead, TLeadStatus } from '@/types';

// One-click moves from the list (client document, 22 December 2026).
const QUICK_MOVES: { status: TLeadStatus; label: string }[] = [
  { status: 'CONTACTED', label: 'Contacted' },
  { status: 'CONVERTED', label: 'Converted' },
  { status: 'CLOSED', label: 'Rejected' },
];

export default function LeadsPage() {
  const [tab, setTab] = useState<TLeadStatus>('NEW');
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<ILead | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState<'import' | 'export' | null>(null);
  const [importResult, setImportResult] = useState<IImportLeadsResult | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const [updateLead] = useUpdateLeadMutation();
  const limit = 10;

  const handleExport = async () => {
    setBusy('export');
    try {
      await downloadFile('/leads/export', `leads-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not export the leads');
    }
    setBusy(null);
  };

  const handleImport = async (file?: File) => {
    if (!file) return;
    setBusy('import');
    try {
      const result = await uploadOneFile<IImportLeadsResult>('/leads/import', file);
      setImportResult(result);
      dispatch(baseApi.util.invalidateTags([tagTypes.leads]));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not import the file');
    }
    setBusy(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const move = (lead: ILead, status: TLeadStatus) =>
    tryCatchWrapper(
      updateLead,
      { params: { id: lead._id }, body: { status } },
      { toastSuccessMessage: `${lead.name}: ${LEAD_STATUS_LABELS[status]}` }
    );

  const { data, isFetching, isError, error, refetch } = useGetLeadsQuery(
    { page: currentPage, limit, status: tab },
    { refetchOnMountOrArgChange: true }
  );
  // The backend sends no per-status counts, so each tab asks for one row and reads `meta.total`.
  const countNew = useGetLeadsQuery({ page: 1, limit: 1, status: 'NEW' });
  const countContacted = useGetLeadsQuery({ page: 1, limit: 1, status: 'CONTACTED' });
  const countConverted = useGetLeadsQuery({ page: 1, limit: 1, status: 'CONVERTED' });
  const countClosed = useGetLeadsQuery({ page: 1, limit: 1, status: 'CLOSED' });
  const tabCounts: Record<TLeadStatus, number | undefined> = {
    NEW: countNew.data?.meta?.total,
    CONTACTED: countContacted.data?.meta?.total,
    CONVERTED: countConverted.data?.meta?.total,
    CLOSED: countClosed.data?.meta?.total,
  };
  const { data: staffData } = useGetStaffListQuery();
  const staffName = new Map((staffData?.data ?? []).map((s) => [s._id, s.name]));
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const head = '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5';
  const columns: Column<ILead>[] = [
    {
      header: 'Name',
      accessorKey: 'name',
      headerClassName: `${head} pl-6`,
      cellClassName: 'pl-6 py-4 text-sm',
      render: (_, row) => <span className="font-semibold text-[#1A1A1E]">{row.name}</span>,
    },
    {
      header: 'Contact',
      accessorKey: 'email',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => (
        <div className="flex flex-col">
          <span>{row.email || '—'}</span>
          {row.phone && <span className="text-xs">{row.phone}</span>}
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'kind',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#1A1A1E]',
      render: (_, row) =>
        row.source === 'MANUAL'
          ? 'Added by the office'
          : row.source === 'IMPORT'
            ? 'Imported'
            : row.kind === 'CONTACT'
              ? 'Contact message'
              : 'Quote request',
    },
    {
      header: 'Plan / pool',
      accessorKey: 'selectedPlanCode',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => [row.selectedPlanCode, row.poolSize].filter(Boolean).join(' · ') || '—',
    },
    {
      header: 'Assigned to',
      accessorKey: 'assignedTo',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => (row.assignedTo ? staffName.get(row.assignedTo) || 'Staff member' : '—'),
    },
    {
      header: 'Received',
      accessorKey: 'createdAt',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => formatDate(row.createdAt),
    },
    {
      header: 'Move to',
      accessorKey: '_id',
      headerClassName: `${head} pr-6`,
      cellClassName: 'pr-6 py-4',
      render: (_, row) => (
        <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
          {QUICK_MOVES.filter((m) => m.status !== row.status).map((m) => (
            <button
              key={m.status}
              type="button"
              onClick={() => move(row, m.status)}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors',
                m.status === 'CLOSED'
                  ? 'border-[#F3D3CF] text-[#B23A2E] hover:bg-[#FDF3F2]'
                  : 'border-[#E8E8E4] text-[#3A3B40] hover:bg-[#F4F4F2]'
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <PageWraper
      title="Leads"
      description={
        <span className="text-[#6B6D75]">
          Quote requests from the website, and leads added or imported by the office
        </span>
      }
      actions={
        <>
          <input
            ref={fileInput}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
          <Button variant="outline" onClick={() => fileInput.current?.click()} disabled={!!busy}>
            <Upload size={16} />
            {busy === 'import' ? 'Importing…' : 'Import'}
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={!!busy}>
            <Download size={16} />
            {busy === 'export' ? 'Exporting…' : 'Export to Excel'}
          </Button>
          <Button onClick={() => setAdding(true)}>
            <Plus size={16} />
            Add lead
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
          {LEAD_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setTab(s);
                setCurrentPage(1);
              }}
              className={cn(
                'pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                tab === s ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
              )}
            >
              <span className="inline-flex items-center gap-2">
                {LEAD_STATUS_LABELS[s]}
                {tabCounts[s] !== undefined && (
                  <span
                    className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      tab === s ? 'bg-[#EEF4FD] text-[#1668D6] font-medium' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                    )}
                  >
                    {tabCounts[s]}
                  </span>
                )}
              </span>
              {tab === s && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
            </button>
          ))}
        </DraggableTabsWrap>

        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-sm text-[#D6493C] flex flex-col items-center gap-3">
            <span>
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
                'Could not load leads.'}
            </span>
            <button type="button" onClick={() => refetch()} className="text-[#1668D6] font-medium cursor-pointer">
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#6B6D75]">No leads in this state.</div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <ReusableTable
              data={items}
              columns={columns}
              scroll={false}
              headerClassName="!bg-white border-b border-[#E8E8E4]"
              onRowClick={(row) => setSelected(row)}
              pagination
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              limit={limit}
              total={total}
            />
          </div>
        )}
      </div>

      {selected && (
        <LeadDetailModal key={selected._id} lead={selected} onClose={() => setSelected(null)} />
      )}
      {adding && <AddLeadModal onClose={() => setAdding(false)} />}
      {importResult && (
        <ReusableModal
          open
          onOpenChange={(o) => !o && setImportResult(null)}
          title="Import finished"
          description="Excel or CSV file: the first row holds the column names (Name, Email or Phone…)."
          maxWidth="sm:max-w-[520px]"
          footer={<Button onClick={() => setImportResult(null)}>Done</Button>}
        >
          <div className="flex flex-col gap-3 text-sm text-[#1A1A1E]">
            <div>
              <b>{importResult.created}</b> new lead{importResult.created === 1 ? '' : 's'} added.
            </div>
            {importResult.skipped > 0 && (
              <div className="text-[#6B6D75]">
                {importResult.skipped} skipped: the email or phone is already in the leads.
              </div>
            )}
            {importResult.errors.length > 0 && (
              <div className="flex flex-col gap-1">
                <span className="text-[#B23A2E] font-medium">Rows not imported:</span>
                <ul className="max-h-48 overflow-y-auto text-xs text-[#6B6D75] list-disc pl-5">
                  {importResult.errors.map((e) => (
                    <li key={e.row}>
                      Row {e.row}: {e.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ReusableModal>
      )}
    </PageWraper>
  );
}
