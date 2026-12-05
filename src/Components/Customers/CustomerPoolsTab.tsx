import { useState } from 'react';
import { ICustomerDetail, ICustomerPool, ICustomerProperty, ICustomerVisit, IPoolEquipmentItem } from '@/types';
import { ChevronDown, ChevronUp, Plus, Pencil } from 'lucide-react';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import {
  useGetPoolEquipmentQuery,
  useGetPoolWaterQuery,
  useGetPoolExtraVisitEntitlementsQuery,
  useGetPoolDocumentsQuery,
} from '@/redux/features/pools/poolsApi';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import EquipmentFormModal from './EquipmentFormModal';
import AddDocumentModal, { DOCUMENT_KIND_LABEL } from './AddDocumentModal';

interface Props {
  detail: ICustomerDetail;
}

type PoolSubTab = 'Overview' | 'Equipment' | 'Readings' | 'Documents' | 'Extra visits' | 'Visit history';

const dims = (pool: ICustomerPool) =>
  pool.length && pool.width
    ? `${pool.length} × ${pool.width}${pool.depth ? ` × ${pool.depth}` : ''} m`
    : pool.volumeM3
      ? `${pool.volumeM3} m³`
      : '—';

export default function CustomerPoolsTab({ detail }: Props) {
  const { pools, properties, visits } = detail;
  const [expandedPoolId, setExpandedPoolId] = useState<string | null>(pools[0]?._id || null);

  if (pools.length === 0) {
    return <div className="py-16 text-center text-sm text-[#6B6D75]">No pools recorded yet.</div>;
  }

  const propertyOf = (propertyId: string) => properties.find((p) => p._id === propertyId);

  return (
    <div className="space-y-4">
      {pools.map((pool) => (
        <PoolCard
          key={pool._id}
          pool={pool}
          property={propertyOf(pool.propertyId)}
          visits={visits.filter((v) => (v.poolId && typeof v.poolId === 'object' ? v.poolId._id : v.poolId) === pool._id)}
          isExpanded={expandedPoolId === pool._id}
          onToggle={() => setExpandedPoolId((prev) => (prev === pool._id ? null : pool._id))}
        />
      ))}
    </div>
  );
}

function PoolCard({
  pool,
  property,
  visits,
  isExpanded,
  onToggle,
}: {
  pool: ICustomerPool;
  property?: ICustomerProperty;
  visits: ICustomerVisit[];
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const [subTab, setSubTab] = useState<PoolSubTab>('Overview');
  const [equipmentModal, setEquipmentModal] = useState<{ open: boolean; item: IPoolEquipmentItem | null }>({
    open: false,
    item: null,
  });

  const { data: equipmentData, isFetching: isEquipmentFetching } = useGetPoolEquipmentQuery(pool._id, {
    skip: !isExpanded,
  });
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const { data: documentsData, isFetching: isDocumentsFetching } = useGetPoolDocumentsQuery(pool._id, {
    skip: !isExpanded,
  });
  const documents = documentsData?.data ?? [];
  const { data: waterData, isFetching: isWaterFetching } = useGetPoolWaterQuery(pool._id, { skip: !isExpanded });
  const { data: entitlementsData, isFetching: isEntitlementsFetching } = useGetPoolExtraVisitEntitlementsQuery(pool._id, {
    skip: !isExpanded,
  });
  const equipment = equipmentData?.data ?? [];
  const water = waterData?.data;
  const entitlements = entitlementsData?.data ?? [];
  const entitlementPolicy = entitlementsData?.meta?.policy;

  return (
    <div
      className={cn(
        'rounded-xl transition-all',
        isExpanded ? 'border-2 border-[#1668D6] bg-white shadow-xs' : 'border border-[#E2E4E9] bg-white hover:border-gray-300'
      )}
    >
      <div className="p-5 flex items-center justify-between border-b border-[#F0F1F3]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold text-[#1A1A1E]">{pool.name}</span>
            <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              {pool.status}
            </Tag>
          </div>
          <div className="text-xs text-[#8C8E96]">
            {dims(pool)} · {pool.waterType || 'Water type not set'}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 text-xs font-medium text-[#1668D6] hover:bg-[#F0F5FD] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          {isExpanded ? (
            <>
              Close <ChevronUp className="size-4" />
            </>
          ) : (
            <>
              Open <ChevronDown className="size-4" />
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="p-5 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0F1F3]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base font-bold text-[#1A1A1E]">{pool.name}</span>
                <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                  {pool.status}
                </Tag>
              </div>
              <div className="text-xs text-[#8C8E96]">
                {property ? [property.address, property.city].filter(Boolean).join(', ') : '—'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
              <div>
                <div className="text-[#8C8E96] mb-0.5">Size</div>
                <div className="font-semibold text-[#1A1A1E]">{dims(pool)}</div>
              </div>
              <div>
                <div className="text-[#8C8E96] mb-0.5">Water type</div>
                <div className="font-semibold text-[#1A1A1E]">{pool.waterType || '—'}</div>
              </div>
              <div>
                <div className="text-[#8C8E96] mb-0.5">Type</div>
                <div className="font-semibold text-[#1A1A1E]">{pool.poolType || '—'}</div>
              </div>
            </div>
          </div>

          <DraggableTabsWrap className="border-b border-[#E2E4E9] gap-6">
            {(['Overview', 'Equipment', 'Readings', 'Documents', 'Extra visits', 'Visit history'] as PoolSubTab[]).map((st) => {
              const isActive = subTab === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSubTab(st)}
                  className={cn(
                    'pb-3 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition-colors shrink-0 whitespace-nowrap',
                    isActive ? 'border-[#1668D6] text-[#1668D6]' : 'border-transparent text-[#6B6D75] hover:text-[#1A1A1E]'
                  )}
                >
                  {st}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {subTab === 'Overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                  <div className="text-xs text-[#8C8E96] mb-1">Size</div>
                  <div className="text-sm font-semibold text-[#1A1A1E]">{dims(pool)}</div>
                </div>
                <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                  <div className="text-xs text-[#8C8E96] mb-1">Water type</div>
                  <div className="text-sm font-semibold text-[#1A1A1E]">{pool.waterType || '—'}</div>
                </div>
                <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                  <div className="text-xs text-[#8C8E96] mb-1">Surface</div>
                  <div className="text-sm font-semibold text-[#1A1A1E]">{pool.surfaceType || '—'}</div>
                </div>
              </div>

              <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                <div className="text-xs text-[#8C8E96] mb-1">Shape</div>
                <div className="text-sm font-semibold text-[#1A1A1E]">{pool.shape || '—'}</div>
              </div>

              <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                <div className="text-xs text-[#8C8E96] mb-1">Address</div>
                <div className="text-sm font-semibold text-[#1A1A1E]">
                  {property ? [property.address, property.city].filter(Boolean).join(', ') : '—'}
                </div>
              </div>
            </div>
          )}

          {subTab === 'Equipment' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEquipmentModal({ open: true, item: null })}
                  className="flex items-center gap-1.5 text-xs font-medium text-[#1668D6] hover:bg-[#F0F5FD] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" /> Add equipment
                </button>
              </div>
              <div className="overflow-x-auto">
              {isEquipmentFetching ? (
                <div className="py-10 flex justify-center">
                  <SpinLoader />
                </div>
              ) : equipment.length === 0 ? (
                <p className="text-xs text-[#8C8E96] italic py-3">No equipment recorded for this pool.</p>
              ) : (
                <table className="w-full text-left text-xs min-w-[480px]">
                  <thead>
                    <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                      <th className="pb-3 font-medium uppercase tracking-wider">Item</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Model</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Installed</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Condition</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Warranty</th>
                      <th className="pb-3 font-medium uppercase tracking-wider"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F3]">
                    {equipment.map((eq) => (
                      <tr key={eq._id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 font-semibold text-[#1A1A1E]">{eq.type}</td>
                        <td className="py-3.5 text-[#6B6D75]">{[eq.brand, eq.model].filter(Boolean).join(' · ') || '—'}</td>
                        <td className="py-3.5 text-[#6B6D75]">{eq.installedAt ? new Date(eq.installedAt).toLocaleDateString() : '—'}</td>
                        <td className="py-3.5">
                          <span
                            className={cn(
                              'inline-block px-2.5 py-0.5 rounded-full text-xs font-medium',
                              eq.condition === 'AGEING' || eq.condition === 'POOR' ? 'bg-[#FFF4E5] text-[#B54708]' : 'bg-[#F2F4F7] text-[#344054]'
                            )}
                          >
                            {eq.condition}
                          </span>
                        </td>
                        <td className="py-3.5 text-[#6B6D75]">{eq.warrantyStatus || '—'}</td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setEquipmentModal({ open: true, item: eq })}
                            className="text-[#8C8E96] hover:text-[#1668D6] p-1 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
                            title="Edit equipment"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              </div>
            </div>
          )}

          {subTab === 'Readings' && (
            <div className="overflow-x-auto">
              {isWaterFetching ? (
                <div className="py-10 flex justify-center">
                  <SpinLoader />
                </div>
              ) : !water || water.readings.length === 0 ? (
                <p className="text-xs text-[#8C8E96] italic py-3">No water readings recorded yet.</p>
              ) : (
                <table className="w-full text-left text-xs min-w-[480px]">
                  <thead>
                    <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                      <th className="pb-3 font-medium uppercase tracking-wider">Parameter</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Last reading</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Good range</th>
                      <th className="pb-3 font-medium uppercase tracking-wider text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F3]">
                    {water.readings.map((r) => (
                      <tr key={r.key} className="hover:bg-gray-50/50">
                        <td className="py-3.5 font-semibold text-[#1A1A1E]">{r.name}</td>
                        <td className="py-3.5 font-medium text-[#1A1A1E]">
                          {r.value} {r.unit}
                        </td>
                        <td className="py-3.5 text-[#6B6D75]">
                          {r.range ? `${r.range.goodFrom} – ${r.range.goodTo} ${r.unit}` : '—'}
                        </td>
                        <td className="py-3.5 text-right">
                          <Tag
                            className={cn(
                              'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
                              r.status === 'GOOD'
                                ? 'bg-[#E8F8F0] text-[#0F9F6E]'
                                : r.status === 'WARNING'
                                  ? 'bg-[#FFF4E5] text-[#B54708]'
                                  : r.status === 'BAD'
                                    ? 'bg-[#FDECEC] text-[#D6493C]'
                                    : 'bg-[#F2F4F7] text-[#344054]'
                            )}
                          >
                            {r.status}
                          </Tag>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {subTab === 'Documents' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDocumentModalOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-medium text-[#1668D6] hover:bg-[#F0F5FD] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" /> Add document
                </button>
              </div>
              {isDocumentsFetching ? (
                <div className="py-10 flex justify-center">
                  <SpinLoader />
                </div>
              ) : documents.length === 0 ? (
                <p className="text-xs text-[#8C8E96] italic py-3">No documents recorded for this pool yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[480px]">
                    <thead>
                      <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                        <th className="pb-3 font-medium uppercase tracking-wider">Title</th>
                        <th className="pb-3 font-medium uppercase tracking-wider">Kind</th>
                        <th className="pb-3 font-medium uppercase tracking-wider">Visible to</th>
                        <th className="pb-3 font-medium uppercase tracking-wider">Added</th>
                        <th className="pb-3 font-medium uppercase tracking-wider"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F1F3]">
                      {documents.map((d) => (
                        <tr key={d._id} className="hover:bg-gray-50/50">
                          <td className="py-3.5 font-semibold text-[#1A1A1E]">{d.title}</td>
                          <td className="py-3.5 text-[#6B6D75]">{DOCUMENT_KIND_LABEL[d.kind] ?? d.kind}</td>
                          <td className="py-3.5 text-[#6B6D75]">{d.visibility === 'CUSTOMER' ? 'Customer and office' : 'Office only'}</td>
                          <td className="py-3.5 text-[#6B6D75]">{new Date(d.createdAt).toLocaleDateString()}</td>
                          <td className="py-3.5 text-right">
                            <a
                              href={resolveImageUrl(d.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-[#1668D6] hover:underline"
                            >
                              Open
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {subTab === 'Extra visits' && (
            <div className="space-y-3">
              {entitlementPolicy && (
                <p className="text-xs text-[#8C8E96]">
                  Policy: {entitlementPolicy.enabled ? `${entitlementPolicy.freeVisitsPerYear} free extra visit(s) per contract year` : 'disabled'}
                  {entitlementPolicy.enabled && !entitlementPolicy.clientApproved ? ' (not yet approved by the client)' : ''}
                </p>
              )}
              {isEntitlementsFetching ? (
                <div className="py-10 flex justify-center">
                  <SpinLoader />
                </div>
              ) : entitlements.length === 0 ? (
                <p className="text-xs text-[#8C8E96] italic py-3">No extra visit allowance recorded for this pool yet.</p>
              ) : (
                <table className="w-full text-left text-xs min-w-[420px]">
                  <thead>
                    <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                      <th className="pb-3 font-medium uppercase tracking-wider">Contract year</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Allowed</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Used</th>
                      <th className="pb-3 font-medium uppercase tracking-wider">Remaining</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F3]">
                    {entitlements.map((e) => (
                      <tr key={e._id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 font-semibold text-[#1A1A1E]">Year {e.contractYear}</td>
                        <td className="py-3.5 text-[#6B6D75]">{e.freeVisitsAllowed}</td>
                        <td className="py-3.5 text-[#6B6D75]">{e.freeVisitsUsed}</td>
                        <td className="py-3.5 text-[#6B6D75]">{Math.max(0, e.freeVisitsAllowed - e.freeVisitsUsed)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {subTab === 'Visit history' && (
            <div className="divide-y divide-[#F0F1F3]">
              {visits.length === 0 ? (
                <p className="text-xs text-[#8C8E96] italic py-3">No visits recorded for this pool yet.</p>
              ) : (
                visits.map((v) => (
                  <div key={v._id} className="py-3.5 flex flex-col sm:flex-row items-start gap-2 sm:gap-8">
                    <div className="w-full sm:w-36 shrink-0">
                      <div className="text-xs font-semibold text-[#1A1A1E]">{new Date(v.scheduledAt).toLocaleDateString()}</div>
                      <div className="text-[11px] text-[#8C8E96]">{v.technicianId?.name || '—'}</div>
                    </div>
                    <div className="text-xs text-[#1A1A1E]">
                      {v.status}
                      {v.report ? ` · pH ${v.report.ph ?? '—'} · Cl ${v.report.chlorine ?? '—'}` : ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {documentModalOpen && (
        <AddDocumentModal poolId={pool._id} equipment={equipment} onClose={() => setDocumentModalOpen(false)} />
      )}

      <EquipmentFormModal
        poolId={pool._id}
        equipment={equipmentModal.item}
        open={equipmentModal.open}
        onClose={() => setEquipmentModal({ open: false, item: null })}
      />
    </div>
  );
}
