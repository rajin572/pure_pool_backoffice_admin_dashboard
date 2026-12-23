import { useSearchParams } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import PlansTab from '@/Components/PricesServices/PlansTab';
import LabourPartsTab from '@/Components/PricesServices/LabourPartsTab';
import EquipmentTab from '@/Components/PricesServices/EquipmentTab';
import ChemicalsTab from '@/Components/PricesServices/ChemicalsTab';
import WaterRangesTab from '@/Components/PricesServices/WaterRangesTab';
import VisitChecklistTab from '@/Components/PricesServices/VisitChecklistTab';
import CostsTab from '@/Components/PricesServices/CostsTab';
import InventoryTab from '@/Components/PricesServices/InventoryTab';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

type PricesTab =
  | 'plans'
  | 'labour-parts'
  | 'equipment'
  | 'chemicals'
  | 'water-ranges'
  | 'visit-checklist'
  | 'costs'
  | 'inventory';

interface TabItem {
  id: PricesTab;
  label: string;
}

const TABS: TabItem[] = [
  { id: 'plans', label: 'Plans' },
  { id: 'labour-parts', label: 'Labour and parts' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'chemicals', label: 'Chemicals' },
  { id: 'water-ranges', label: 'Water ranges' },
  { id: 'visit-checklist', label: 'Visit checklist' },
  { id: 'costs', label: 'Costs' },
  { id: 'inventory', label: 'Inventory' },
];

export default function PricesServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as PricesTab;
  const activeTab: PricesTab = TABS.some((t) => t.id === rawTab) ? rawTab : 'plans';
  const setActiveTab = (tab: PricesTab) => setSearchParams({ tab });

  return (
    <div>
      {/* Operational alert banner */}

      <PageWraper
        title="Prices and services"
        description={
          <span className="text-[#6B6D75]">
            The services you offer, what you charge, and what technicians record during visits.
          </span>
        }
        className="py-8"
      >
        {/* Tab Navigation */}
        <DraggableTabsWrap className="border-b border-[#E8E8E4] mb-6 gap-8">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer shrink-0 ${isActive
                  ? 'text-[#1668D6] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#1668D6]'
                  : 'text-[#6B6D75] hover:text-[#101828]'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </DraggableTabsWrap>

        {/* Tab Contents */}
        <div>
          {activeTab === 'plans' && <PlansTab />}
          {activeTab === 'labour-parts' && <LabourPartsTab />}
          {activeTab === 'equipment' && <EquipmentTab />}
          {activeTab === 'chemicals' && <ChemicalsTab />}
          {activeTab === 'water-ranges' && <WaterRangesTab />}
          {activeTab === 'visit-checklist' && <VisitChecklistTab />}
          {activeTab === 'costs' && <CostsTab />}
          {activeTab === 'inventory' && <InventoryTab />}
        </div>
      </PageWraper>
    </div>
  );
}
