import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';
import { Button } from '@/Components/ui/button';
import { Check, Edit, Trash2 } from 'lucide-react';
import { getContractById, DUMMY_CONTRACTS } from '@/Components/Contracts/data';
import { IContractItem } from '@/types';
import EditContractModal from '@/Components/Contracts/EditContractModal';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { toast } from 'sonner';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetContractByIdQuery,
  useUpdateContractMutation,
  useDeleteContractMutation,
} from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function ContractDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Modals state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // TODO: wire to useGetContractByIdQuery once the endpoint exists:
  /*
  const { data, isFetching } = useGetContractByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [updateContract] = useUpdateContractMutation();
  const [deleteContract] = useDeleteContractMutation();
  const contractData = data?.data;
  */

  const isFetching = false;

  // Find contract in dummy data matching id, or fallback to first contract (Residencial Las Acacias)
  const initialContract: IContractItem =
    (id ? getContractById(id) : null) || DUMMY_CONTRACTS[0];

  const [contract, setContract] = useState<IContractItem>(initialContract);

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="space-y-6">
        <EmergencyBanner viewHref="/admin/emergency/1" />
        <Container className="py-20 text-center">
          <p className="text-[#6B6D75] text-base mb-4">Contract not found.</p>
          <button
            type="button"
            onClick={() => navigate('/admin/contracts')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to Contracts
          </button>
        </Container>
      </div>
    );
  }

  const handleDownloadPdf = () => {
    toast.success(`Downloading contract PDF for ${contract.customer}...`);
  };

  const handleDeleteConfirm = async () => {
    // TODO: wire to useDeleteContractMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      deleteContract,
      { params: { id: contract.id } },
      { toastLoadingMessage: 'Terminating contract...', toastSuccessMessage: 'Contract terminated successfully' }
    );
    if (res?.success) {
      navigate('/admin/contracts');
      return;
    }
    */

    toast.success(`Contract for ${contract.customer} terminated.`);
    setDeleteConfirmOpen(false);
    navigate('/admin/contracts');
  };

  return (
    <>
      {/* Top Emergency Banner matching design */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <Container className="space-y-6 py-6 max-w-7xl mx-auto">
        {/* Breadcrumb Header matching Pure Pool Backoffice-1.png */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => navigate('/admin/contracts')}
              className="text-[#1668D6] hover:underline font-medium cursor-pointer"
            >
              ← Contracts
            </button>
            <span className="text-[#9A9CA3]">/</span>
            <span className="text-[#6B6D75]">{contract.customer}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(true)}
              className="rounded-xl border-[#E8E8E4] hover:bg-gray-50 text-xs font-medium cursor-pointer flex items-center gap-1.5"
            >
              <Edit className="size-3.5" />
              Edit contract
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteConfirmOpen(true)}
              className="rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 text-xs font-medium cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="size-3.5" />
              Terminate
            </Button>
          </div>
        </div>

        {/* 2-Column Grid Layout matching Pure Pool Backoffice-1.png */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (Span 2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: Contract Summary */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#1A1A1E]">
                    {contract.customer}
                  </h2>
                  <p className="text-sm text-[#6B6D75] mt-1">
                    {contract.poolName} · {contract.plan} plan
                  </p>
                </div>
                <div>
                  {contract.status === 'Ending soon' ? (
                    <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                      Ending soon
                    </Tag>
                  ) : contract.status === 'Expired' ? (
                    <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                      Expired
                    </Tag>
                  ) : (
                    <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
                      Active
                    </Tag>
                  )}
                </div>
              </div>

              <div className="border-t border-[#E8E8E4] my-6" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-[#6B6D75]">Start</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.start}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">End</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.end}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">Value</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.value}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6D75]">Visits/year</p>
                  <p className="text-base font-semibold text-[#1A1A1E] mt-1">
                    {contract.visitsPerYear}
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2: What's included */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <div>
                <h3 className="text-base font-semibold text-[#1A1A1E]">
                  What's included
                </h3>
                <p className="text-xs text-[#6B6D75] mt-0.5">
                  {contract.plan} plan
                </p>
              </div>

              <div className="border-t border-[#E8E8E4] my-5" />

              <div className="space-y-4">
                {contract.includedItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Check className="size-4 text-[#12B76A] shrink-0" />
                    <span className="text-sm text-[#1A1A1E]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (Span 1) */}
          <div className="space-y-6">
            {/* Card 3: Signature status */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#1A1A1E]">
                Signature status
              </h3>

              <div className="mt-4">
                <div className="flex items-center gap-2 text-[#027A48] font-semibold text-sm">
                  <Check className="size-4 text-[#027A48]" />
                  <span>{contract.signature.status}</span>
                </div>
                <p className="text-sm text-[#1A1A1E] mt-3 font-normal">
                  {contract.signature.signedBy}
                </p>
                <p className="text-xs text-[#6B6D75] mt-1">
                  On {contract.signature.signedDate}
                </p>
              </div>
            </div>

            {/* Card 4: Key dates */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-base font-semibold text-[#1A1A1E]">
                Key dates
              </h3>

              <div className="mt-5 space-y-5">
                {contract.keyDates.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div
                      className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${item.status === 'completed'
                          ? 'bg-[#12B76A]'
                          : 'bg-[#D0D5DD]'
                        }`}
                    />
                    <div>
                      <p className="text-sm font-medium text-[#1A1A1E]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#6B6D75] mt-0.5">
                        {item.date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#E8E8E4] my-4" />

              <p className="text-xs text-[#6B6D75]">
                {contract.remainingDaysText}
              </p>
            </div>

            {/* Action: Download PDF */}
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadPdf}
              className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE6] text-[#1A1A1E] font-medium py-3 h-auto rounded-xl border border-transparent shadow-none cursor-pointer text-sm"
            >
              Download PDF
            </Button>
          </div>
        </div>
      </Container>

      {/* Edit Contract Modal */}
      <EditContractModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        contract={contract}
        onUpdated={(updated) => {
          setContract(updated);
          toast.success('Contract updated successfully');
        }}
      />

      {/* Terminate Confirm Modal */}
      <ConfirmModal<IContractItem>
        open={deleteConfirmOpen}
        onCancel={() => setDeleteConfirmOpen(false)}
        currentRecord={contract}
        onConfirm={handleDeleteConfirm}
        title="Terminate Contract"
        description={`Are you sure you want to terminate the contract for ${contract.customer}? This agreement will be marked as inactive.`}
        confirmText="Terminate"
        cancelText="Cancel"
        variant="danger"
        iconPreset="cancel"
      />
    </>
  );
}

