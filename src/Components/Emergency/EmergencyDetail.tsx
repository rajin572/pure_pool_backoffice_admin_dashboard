import { useState } from 'react';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Problem } from '@/pages/TodaysWorks/Emergency/EmergencyPage';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { Button } from '@/Components/ui/button';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import { Check } from 'lucide-react';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetProblemByIdQuery,
  useUpdateProblemMutation,
  useDeleteProblemMutation,
} from '@/redux/features/emergency/emergencyApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function EmergencyDetail({ problem, onBack }: { problem: Problem; onBack: () => void }) {
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [sortedModalOpen, setSortedModalOpen] = useState(false);
  const [searchTech, setSearchTech] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const handleAssign = async () => {
    // TODO: wire to useUpdateProblemMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateProblem,
      {
        id: problem.id,
        data: {
          status: 'Being handled',
        },
      },
      { toastLoadingMessage: 'Assigning technician...', toastSuccessMessage: 'Technician dispatched successfully' }
    );
    */
    setAssignModalOpen(false);
  };

  const handleMarkSorted = async () => {
    // TODO: wire to useUpdateProblemMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateProblem,
      {
        id: problem.id,
        data: {
          status: 'Sorted',
        },
      },
      { toastLoadingMessage: 'Marking problem as sorted...', toastSuccessMessage: 'Problem marked as sorted' }
    );
    */
    setSortedModalOpen(false);
  };

  return (
    <>
      <div>
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-sm font-medium cursor-pointer hover:underline" style={{ color: '#1668D6' }}>← Emergency</button>
          <span style={{ color: '#D6D6D0' }}>/</span>
          <span className="text-sm" style={{ color: '#9A9CA3' }}>{problem.customer}</span>
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_280px] items-start">
          <div className="rounded-xl overflow-hidden bg-white border border-[#E8E8E4]">
            <div className="px-6 py-5 border-b border-[#E8E8E4]">
              <div className="flex items-center gap-3 mb-3">
                {problem.severity === 'Emergency' && <Tag theme="error">Emergency</Tag>}
                {problem.severity === 'High' && <Tag theme="warning">High</Tag>}
                {problem.severity === 'Medium' && <Tag theme="blue">Medium</Tag>}
                {problem.severity === 'Low' && <Tag theme="blue">Low</Tag>}
              </div>
              <h2 className="font-semibold text-2xl text-[#16171A] mb-1">{problem.description}</h2>
              <div className="text-sm text-[#9A9CA3]">{problem.customer} · {problem.pool} · reported by {problem.reporter}, {problem.age}</div>
            </div>
            <div className="px-6 py-5">
              <div className="text-sm p-4 rounded-lg bg-[#F4F4F2] text-[#3A3B40]">
                "{problem.reporter}'s note: {problem.description}. Customer has been informed. Immediate attention recommended."
              </div>
              <div className="flex items-center gap-2 mt-4">
                {[0, 1].map((i) => (
                  <div key={i} className="rounded-lg flex items-center justify-center text-xs bg-[#F4F4F2] border border-[#E8E8E4] text-[#9A9CA3]" style={{ width: 80, height: 60 }}>Photo {i + 1}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <button onClick={() => setAssignModalOpen(true)} className="w-full text-sm font-medium rounded-lg h-10 bg-[#1668D6] text-white cursor-pointer hover:bg-blue-700 transition-colors">
              Send technician
            </button>
            <button onClick={() => setSortedModalOpen(true)} className="w-full text-sm font-medium rounded-lg h-10 bg-[#ECFAF4] text-[#0F9F6E] border border-[#B6EDD8] cursor-pointer hover:bg-green-100 transition-colors">
              Mark as sorted
            </button>
          </div>
        </div>
      </div>

      <ReusableModal
        open={assignModalOpen}
        onOpenChange={(v) => {
          setAssignModalOpen(v);
          if (!v) setSelectedTech(null); // Reset on close
        }}
        title="Assign this job"
        maxWidth="sm:max-w-[550px]"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <Button variant="outline" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedTech}
              className={selectedTech ? "bg-[#1668D6] text-white hover:bg-blue-700 shadow-none" : "bg-[#DBEAFF] text-[#1668D6] hover:bg-[#DBEAFF] shadow-none opacity-50"}
            >
              Assign
            </Button>
          </div>
        }
      >
        <div className="mb-5">
          <p className="font-medium text-[#16171A]">{problem.description}</p>
          <p className="text-sm text-[#6B6D75]">{problem.pool}, Madrid</p>
        </div>

        <div className="space-y-2 mb-4">
          <label className="text-sm text-[#6B6D75]">Who should go?</label>
          <ReuseSearchInput
            placeholder="Search technicians..."
            setSearch={setSearchTech}
            className="w-full"
            inputClassName="w-full px-4 py-2 text-sm border border-[#E8E8E4] rounded-lg bg-[#F9F9F8]"
          />
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-amber-500 text-xs">★</span>
              <span className="text-xs font-medium text-[#C77A0A]">Suggested</span>
            </div>
            <div
              onClick={() => setSelectedTech('CM')}
              className={`border rounded-lg p-3 flex items-center justify-between cursor-pointer transition-colors ${selectedTech === 'CM'
                ? 'border-[#1668D6] bg-[#F3F8FF]'
                : 'border-amber-200 hover:bg-gray-50'
                }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EEF4FD] text-[#1668D6] flex items-center justify-center text-sm font-medium shrink-0">CM</div>
                <div>
                  <div className="text-sm font-medium text-[#16171A]">Carlos Martínez</div>
                  <div className="text-xs text-[#6B6D75]">Closest — 2.1 km away · Has room today (5 of 8)</div>
                </div>
              </div>
              {selectedTech === 'CM' && (
                <div className="w-5 h-5 rounded-full bg-[#1668D6] flex items-center justify-center text-white shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[#6B6D75] mb-2">Everyone else</div>
            <div className="space-y-2">
              {[
                { initials: 'JR', name: 'Javier Ruiz', desc: 'Madrid Sur · 4 of 7' },
                { initials: 'ET', name: 'Elena Torres', desc: 'Madrid Oeste · 3 of 5' },
                { initials: 'SR', name: 'Sofía Ramos', desc: 'Madrid Norte · 4 of 9' },
                { initials: 'MS', name: 'Miguel Santos', desc: 'Madrid Este · 0 of 6', notAvailable: true },
                { initials: 'DN', name: 'David Navarro', desc: 'Madrid Centro · 6 of 6' },
              ].filter((t) => !searchTech || t.name.toLowerCase().includes(searchTech.toLowerCase()) || t.desc.toLowerCase().includes(searchTech.toLowerCase())).map((tech, i) => {
                const isSelected = selectedTech === tech.initials;
                return (
                  <div
                    key={i}
                    onClick={() => !tech.notAvailable && setSelectedTech(tech.initials)}
                    className={`border rounded-lg p-3 flex items-center justify-between transition-colors ${tech.notAvailable
                      ? 'border-[#E8E8E4] opacity-70 bg-gray-50'
                      : isSelected
                        ? 'border-[#1668D6] bg-[#F3F8FF] cursor-pointer'
                        : 'border-[#E8E8E4] hover:bg-gray-50 cursor-pointer'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white border border-[#E8E8E4] flex items-center justify-center text-sm font-medium text-[#1668D6] shrink-0">{tech.initials}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#16171A]">{tech.name}</span>
                          {tech.notAvailable && <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Not available</span>}
                        </div>
                        <div className="text-xs text-[#6B6D75]">{tech.desc}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-[#1668D6] flex items-center justify-center text-white shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ReusableModal>

      <ConfirmModal<Problem>
        open={sortedModalOpen}
        onCancel={() => setSortedModalOpen(false)}
        currentRecord={problem}
        onConfirm={handleMarkSorted}
        title="Mark as sorted?"
        description={
          <div className="text-sm text-[#6B6D75] mt-2">
            <p className="mb-1">You're about to mark this problem as sorted:</p>
            <p className="font-medium text-[#16171A] mb-4">"{problem.description}"</p>
            <p>This will move it to the Sorted tab. Make sure the issue is genuinely resolved before confirming.</p>
          </div>
        }
        confirmText="Yes, mark as sorted"
        cancelText="Cancel"
        variant="success"
        iconPreset="accept"
      />
    </>
  );
}
