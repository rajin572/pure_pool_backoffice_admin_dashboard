import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Search, Star } from 'lucide-react';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
// TODO: wire to useUpdateRequestMutation once the endpoint exists.
// import { useUpdateRequestMutation } from '@/redux/features/requests/requestsApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  open: boolean;
  onClose: () => void;
  requestTitle: string;
  customerName: string;
  poolName: string;
  onConfirmReassign: (techName: string) => void;
}

interface Tech {
  id: number;
  name: string;
  area: string;
  done: number;
  total: number;
  distance?: string;
  suggested?: boolean;
}

const technicians: Tech[] = [
  { id: 2, name: 'Javier Ruiz', area: 'Madrid Sur', done: 4, total: 7, distance: '3.2 km away, has room today', suggested: true },
  { id: 3, name: 'Elena Torres', area: 'Madrid Oeste', done: 3, total: 5 },
  { id: 4, name: 'Sofía Ramos', area: 'Madrid Norte', done: 4, total: 9 },
  { id: 5, name: 'Miguel Santos', area: 'Madrid Este', done: 0, total: 6 },
  { id: 6, name: 'David Navarro', area: 'Madrid Centro', done: 6, total: 6 },
];

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('');
}

export default function ReassignModal({
  open,
  onClose,
  requestTitle,
  customerName,
  poolName,
  onConfirmReassign,
}: Props) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number | null>(null);

  // TODO: wire to useUpdateRequestMutation once the endpoint exists.
  // const [updateRequest] = useUpdateRequestMutation();

  const filtered = technicians.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.area.toLowerCase().includes(search.toLowerCase())
  );

  const suggested = filtered.find((t) => t.suggested);
  const others = filtered.filter((t) => !t.suggested);
  const selectedTech = technicians.find((t) => t.id === selected);

  const handleConfirm = () => {
    if (!selectedTech) return;
    onConfirmReassign(selectedTech.name);
    onClose();
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button
        onClick={onClose}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
      >
        Cancel
      </button>
      <button
        onClick={handleConfirm}
        disabled={!selected}
        className={`text-sm font-medium px-5 rounded-lg transition-colors ${selected
          ? 'bg-[#1668D6] text-white hover:bg-[#0F52AC] cursor-pointer'
          : 'bg-[#F4F4F2] text-[#9A9CA3] cursor-not-allowed'
          }`}
        style={{ height: 40 }}
      >
        Confirm reassignment
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Reassign this request"
      description={`${customerName} · ${poolName} · ${requestTitle}`}
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[480px]"
      footer={footer}
    >
      <div className="space-y-5 -mx-5 -mt-2">
        {/* Search */}
        <div className="px-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9A9CA3]" />
            <input
              type="text"
              placeholder="Search technicians..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 text-sm rounded-lg"
              style={{
                height: 40,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E8E8E4',
                color: '#16171A',
                outline: 'none',
              }}
            />
          </div>
          <ReuseSearchInput
            placeholder="Search technicians..."
            setSearch={setSearch}
            className="w-full"
            inputClassName="h-10 py-0 text-sm bg-white border-[#E8E8E4] focus-visible:border-[#1668D6]"
          />
        </div>

        {/* Suggested */}
        {suggested && (
          <div className="px-5">
            <div className="flex items-center gap-1.5 mb-2">
              <Star className="w-3.5 h-3.5 text-[#C77A0A] fill-[#C77A0A]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3]">Suggested</span>
            </div>
            <TechCard
              tech={suggested}
              isSelected={selected === suggested.id}
              onSelect={() => setSelected(suggested.id)}
            />
          </div>
        )}

        {/* Everyone else */}
        {others.length > 0 && (
          <div className="px-5">
            <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#9A9CA3]">
              Everyone else
            </div>
            <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
              {others.map((tech) => (
                <TechCard
                  key={tech.id}
                  tech={tech}
                  isSelected={selected === tech.id}
                  onSelect={() => setSelected(tech.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </ReusableModal>
  );
}

function TechCard({
  tech,
  isSelected,
  onSelect,
}: {
  tech: Tech;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isFull = tech.done >= tech.total && tech.total > 0;

  return (
    <button
      onClick={onSelect}
      className="w-full text-left rounded-xl px-3.5 py-3 transition-all cursor-pointer"
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : '#FFFFFF',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ width: 34, height: 34, backgroundColor: '#EEF4FD', color: '#1668D6' }}
        >
          {initials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-[#16171A]">{tech.name}</div>
          <div className="text-xs mt-0.5 text-[#9A9CA3]">
            {tech.distance ? (
              tech.distance
            ) : (
              <>
                {tech.area} ·{' '}
                <span className={isFull ? 'text-red-500 font-medium' : ''}>
                  {tech.done} of {tech.total}
                </span>
              </>
            )}
          </div>
        </div>
        {isSelected && (
          <div
            className="flex-shrink-0 rounded-full flex items-center justify-center"
            style={{ width: 18, height: 18, backgroundColor: '#1668D6' }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M2 5L4.5 7.5L8.5 3"
                stroke="white"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>
    </button>
  );
}

