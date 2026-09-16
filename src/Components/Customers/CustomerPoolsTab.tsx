import { useState } from 'react';
import { ICustomerDetail, ICustomerPool } from '@/types';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

interface Props {
  customer: ICustomerDetail;
}

type PoolSubTab = 'Overview' | 'Equipment' | 'Readings' | 'Visit history';

export default function CustomerPoolsTab({ customer }: Props) {
  const [expandedPoolId, setExpandedPoolId] = useState<string | null>(customer.pools[0]?.id || null);
  const [activeSubTabs, setActiveSubTabs] = useState<Record<string, PoolSubTab>>({
    [customer.pools[0]?.id || 'pool-1']: 'Overview',
  });

  const togglePool = (poolId: string) => {
    setExpandedPoolId((prev) => (prev === poolId ? null : poolId));
  };

  const setPoolSubTab = (poolId: string, subTab: PoolSubTab) => {
    setActiveSubTabs((prev) => ({ ...prev, [poolId]: subTab }));
  };

  return (
    <div className="space-y-4">
      {customer.pools.map((pool: ICustomerPool) => {
        const isExpanded = expandedPoolId === pool.id;
        const currentSubTab = activeSubTabs[pool.id] || 'Overview';

        return (
          <div
            key={pool.id}
            className={cn(
              'rounded-xl transition-all',
              isExpanded
                ? 'border-2 border-[#1668D6] bg-white shadow-xs'
                : 'border border-[#E2E4E9] bg-white hover:border-gray-300'
            )}
          >
            {/* Pool Accordion Header */}
            <div className="p-5 flex items-center justify-between border-b border-[#F0F1F3]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base font-semibold text-[#1A1A1E]">{pool.name}</span>
                  <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                    {pool.status}
                  </Tag>
                </div>
                <div className="text-xs text-[#8C8E96]">
                  {pool.dimensions} · {pool.waterType}
                </div>
              </div>

              <button
                type="button"
                onClick={() => togglePool(pool.id)}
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

            {/* Expanded Pool Content */}
            {isExpanded && (
              <div className="p-5 space-y-6">
                {/* Pool Sub Header Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F0F1F3]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base font-bold text-[#1A1A1E]">{pool.name}</span>
                      <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                        {pool.status}
                      </Tag>
                    </div>
                    <div className="text-xs text-[#8C8E96]">{pool.address}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
                    <div>
                      <div className="text-[#8C8E96] mb-0.5">Size</div>
                      <div className="font-semibold text-[#1A1A1E]">{pool.size}</div>
                    </div>
                    <div>
                      <div className="text-[#8C8E96] mb-0.5">Water type</div>
                      <div className="font-semibold text-[#1A1A1E]">{pool.waterType}</div>
                    </div>
                    <div>
                      <div className="text-[#8C8E96] mb-0.5">Last visit</div>
                      <div className="font-semibold text-[#1A1A1E]">{pool.lastVisit}</div>
                    </div>
                  </div>
                </div>

                {/* Sub-Tabs Nav */}
                <DraggableTabsWrap className="border-b border-[#E2E4E9] gap-6">
                  {(['Overview', 'Equipment', 'Readings', 'Visit history'] as PoolSubTab[]).map(
                    (st) => {
                      const isActive = currentSubTab === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setPoolSubTab(pool.id, st)}
                          className={cn(
                            'pb-3 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition-colors shrink-0 whitespace-nowrap',
                            isActive
                              ? 'border-[#1668D6] text-[#1668D6]'
                              : 'border-transparent text-[#6B6D75] hover:text-[#1A1A1E]'
                          )}
                        >
                          {st}
                        </button>
                      );
                    }
                  )}
                </DraggableTabsWrap>

                {/* Sub-Tab 1: Overview */}
                {currentSubTab === 'Overview' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                        <div className="text-xs text-[#8C8E96] mb-1">Size</div>
                        <div className="text-sm font-semibold text-[#1A1A1E]">{pool.size}</div>
                      </div>
                      <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                        <div className="text-xs text-[#8C8E96] mb-1">Water type</div>
                        <div className="text-sm font-semibold text-[#1A1A1E]">{pool.waterType}</div>
                      </div>
                      <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                        <div className="text-xs text-[#8C8E96] mb-1">Last visit</div>
                        <div className="text-sm font-semibold text-[#1A1A1E]">{pool.lastVisit}</div>
                      </div>
                    </div>

                    <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                      <div className="text-xs text-[#8C8E96] mb-1">Shape</div>
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-4 h-2.5 bg-[#1668D6] rounded-xs" />
                        <span className="text-sm font-semibold text-[#1A1A1E]">{pool.shape}</span>
                      </div>
                    </div>

                    <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                      <div className="text-xs text-[#8C8E96] mb-1">Address</div>
                      <div className="text-sm font-semibold text-[#1A1A1E]">{pool.address}</div>
                    </div>

                    <div className="bg-[#F8F9FA] rounded-xl p-4 border border-[#F0F1F3]">
                      <div className="text-xs text-[#8C8E96] mb-2">Equipment summary</div>
                      <div className="flex flex-wrap gap-2">
                        {pool.equipmentSummary.map((item) => {
                          const isHeater = item.toLowerCase() === 'heater';
                          return (
                            <span
                              key={item}
                              className={cn(
                                'text-xs font-medium px-3 py-1 rounded-md border',
                                isHeater
                                  ? 'bg-[#FFF4E5] text-[#B54708] border-[#FEDF89]'
                                  : 'bg-white text-[#1A1A1E] border-[#E2E4E9]'
                              )}
                            >
                              {item}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-Tab 2: Equipment (Pure Pool Backoffice-5.png) */}
                {currentSubTab === 'Equipment' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[480px]">
                      <thead>
                        <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                          <th className="pb-3 font-medium uppercase tracking-wider">ITEM</th>
                          <th className="pb-3 font-medium uppercase tracking-wider">MODEL</th>
                          <th className="pb-3 font-medium uppercase tracking-wider">INSTALLED</th>
                          <th className="pb-3 font-medium uppercase tracking-wider">CONDITION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F1F3]">
                        {pool.equipment.map((eq) => (
                          <tr key={eq.item} className="hover:bg-gray-50/50">
                            <td className="py-3.5 font-semibold text-[#1A1A1E]">{eq.item}</td>
                            <td className="py-3.5 text-[#6B6D75]">{eq.model}</td>
                            <td className="py-3.5 text-[#6B6D75]">{eq.installed}</td>
                            <td className="py-3.5">
                              <span
                                className={cn(
                                  'inline-block px-2.5 py-0.5 rounded-full text-xs font-medium',
                                  eq.condition === 'Ageing'
                                    ? 'bg-[#FFF4E5] text-[#B54708]'
                                    : 'bg-[#F2F4F7] text-[#344054]'
                                )}
                              >
                                {eq.condition}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Sub-Tab 3: Readings (Pure Pool Backoffice-6.png) */}
                {currentSubTab === 'Readings' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[480px]">
                      <thead>
                        <tr className="border-b border-[#E2E4E9] text-[#8C8E96]">
                          <th className="pb-3 font-medium uppercase tracking-wider">PARAMETER</th>
                          <th className="pb-3 font-medium uppercase tracking-wider">LAST READING</th>
                          <th className="pb-3 font-medium uppercase tracking-wider">NORMAL RANGE</th>
                          <th className="pb-3 font-medium uppercase tracking-wider text-right">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F1F3]">
                        {pool.readings.map((rd) => (
                          <tr key={rd.parameter} className="hover:bg-gray-50/50">
                            <td className="py-3.5 font-semibold text-[#1A1A1E]">{rd.parameter}</td>
                            <td className="py-3.5 font-medium text-[#1A1A1E]">{rd.lastReading}</td>
                            <td className="py-3.5 text-[#6B6D75]">{rd.normalRange}</td>
                            <td className="py-3.5 text-right">
                              <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                                {rd.status}
                              </Tag>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Sub-Tab 4: Visit History (Pure Pool Backoffice-7.png) */}
                {currentSubTab === 'Visit history' && (
                  <div className="divide-y divide-[#F0F1F3]">
                    {pool.visitsHistory.map((vh) => (
                      <div key={vh.date + vh.technician} className="py-3.5 flex flex-col sm:flex-row items-start gap-2 sm:gap-8">
                        <div className="w-full sm:w-36 shrink-0">
                          <div className="text-xs font-semibold text-[#1A1A1E]">{vh.date}</div>
                          <div className="text-[11px] text-[#8C8E96]">{vh.technician}</div>
                        </div>
                        <div className="text-xs text-[#1A1A1E]">{vh.description}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

