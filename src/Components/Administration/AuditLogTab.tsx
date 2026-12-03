import { useState } from 'react';
import { ChevronDown, ChevronRight, Lock } from 'lucide-react';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { IAuditLogEntry } from '@/types';
import { useGetAuditLogsQuery } from '@/redux/features/administration/administrationApi';
import { useGetMeQuery } from '@/redux/features/auth/authApi';
import { formatDateTime } from '@/utils/dateFormet';

export default function AuditLogTab() {
  const { data: meRes } = useGetMeQuery();
  const role = meRes?.data.role;
  const allowed = role === 'ADMIN' || role === 'MANAGER';

  const [entity, setEntity] = useState('');
  const [entityId, setEntityId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const limit = 20;

  const { data, isFetching, isError, error } = useGetAuditLogsQuery(
    { entity: entity || undefined, entityId: entityId || undefined, page: currentPage, limit },
    { skip: !allowed, refetchOnMountOrArgChange: true },
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  if (!allowed) {
    return (
      <div className="py-20 flex flex-col items-center gap-2 text-center text-sm text-[#6B6D75]">
        <Lock className="size-6 text-[#9A9CA3]" />
        Only Admin and Manager can view the audit log.
      </div>
    );
  }

  const columns: Column<IAuditLogEntry>[] = [
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pl-6 w-8',
      cellClassName: 'pl-6 py-4',
      render: (_, row) => (
        <button
          type="button"
          onClick={() => setExpandedId((prev) => (prev === row._id ? null : row._id))}
          className="text-[#9A9CA3] hover:text-[#1A1A1E] cursor-pointer"
        >
          {expandedId === row._id ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      ),
    },
    {
      header: 'Action',
      accessorKey: 'action',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm font-medium text-[#1A1A1E]',
      // Actions are free codes from the backend (CATALOG_UPDATE, ...): show them readable, keep the raw code on hover.
      render: (val) => <span title={String(val)}>{String(val).replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</span>,
    },
    {
      header: 'Entity',
      accessorKey: 'entity',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => <span>{row.entity} · {row.entityId}</span>,
    },
    {
      header: 'Actor',
      accessorKey: 'actorId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val ? String(val) : '—'}</span>,
    },
    {
      header: 'When',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-sm text-[#6B6D75]',
      render: (val) => <span>{formatDateTime(val as string)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-[#6B6D75]">Entity</label>
          <input
            value={entity}
            onChange={(e) => { setEntity(e.target.value); setCurrentPage(1); }}
            placeholder="e.g. Setting, Incident, ServiceRequest"
            className="h-9 w-56 text-sm bg-white border border-[#E8E8E4] rounded-lg px-3 outline-none focus:border-[#1668D6]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-[#6B6D75]">Entity ID</label>
          <input
            value={entityId}
            onChange={(e) => { setEntityId(e.target.value); setCurrentPage(1); }}
            placeholder="Exact id"
            className="h-9 w-56 text-sm bg-white border border-[#E8E8E4] rounded-lg px-3 outline-none focus:border-[#1668D6]"
          />
        </div>
      </div>

      <p className="text-xs text-[#9A9CA3]">
        "Actor" and "entity" show raw ids — the backend doesn't resolve them to names on this endpoint.
      </p>

      <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
        {isFetching && items.length === 0 ? (
          <div className="py-16 flex justify-center"><SpinLoader /></div>
        ) : isError ? (
          <div className="py-16 text-center text-sm text-[#D6493C]">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load the audit log.'}
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#6B6D75]">No matching entries.</div>
        ) : (
          <>
            <ReusableTable
              data={items}
              columns={columns}
              scroll={false}
              pagination
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              limit={limit}
              total={total}
            />
            {expandedId && (
              <div className="border-t border-[#E8E8E4] p-4 bg-[#FAFBFD]">
                {(() => {
                  const row = items.find((i) => i._id === expandedId);
                  if (!row) return null;
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <div className="font-medium text-[#6B6D75] mb-1">Before</div>
                        <pre className="whitespace-pre-wrap break-all bg-white border border-[#E8E8E4] rounded-lg p-2.5 text-[#3A3B40]">{JSON.stringify(row.before, null, 2) || '—'}</pre>
                      </div>
                      <div>
                        <div className="font-medium text-[#6B6D75] mb-1">After</div>
                        <pre className="whitespace-pre-wrap break-all bg-white border border-[#E8E8E4] rounded-lg p-2.5 text-[#3A3B40]">{JSON.stringify(row.after, null, 2) || '—'}</pre>
                      </div>
                      <div>
                        <div className="font-medium text-[#6B6D75] mb-1">Metadata</div>
                        <pre className="whitespace-pre-wrap break-all bg-white border border-[#E8E8E4] rounded-lg p-2.5 text-[#3A3B40]">{JSON.stringify(row.metadata, null, 2) || '—'}</pre>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
