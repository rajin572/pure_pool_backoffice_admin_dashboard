import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormDatePicker, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IContract } from '@/types';
import { useUpdateContractMutation } from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { toDateOnly } from '@/utils/dateOnly';

export interface EditContractFormValues {
  startDate?: Date;
  expectedSignerName: string;
  signerTitle: string;
  visitsIncluded: string;
  notes: string;
}

interface EditContractModalProps {
  open: boolean;
  onClose: () => void;
  contract?: IContract | null;
}

export default function EditContractModal({ open, onClose, contract }: EditContractModalProps) {
  const [updateContract, { isLoading }] = useUpdateContractMutation();
  const canMoveStart = !contract?.installationCompletedAt;

  const form = useForm<EditContractFormValues>({
    defaultValues: { expectedSignerName: '', signerTitle: '', visitsIncluded: '', notes: '' },
  });
  const { control, reset } = form;

  useEffect(() => {
    if (contract && open) {
      reset({
        startDate: contract.startsAt ? new Date(contract.startsAt) : undefined,
        expectedSignerName: contract.expectedSignerName || '',
        signerTitle: contract.signerTitle || '',
        visitsIncluded: contract.visitsIncluded != null ? String(contract.visitsIncluded) : '',
        notes: contract.notes || '',
      });
    }
  }, [contract, open, reset]);

  const handleSubmit = async (values: EditContractFormValues) => {
    if (!contract) return;
    const res = await tryCatchWrapper(
      updateContract,
      {
        params: { id: contract._id },
        body: {
          startsAt: canMoveStart && values.startDate ? toDateOnly(values.startDate) : undefined,
          expectedSignerName: values.expectedSignerName || undefined,
          signerTitle: values.signerTitle || undefined,
          visitsIncluded: values.visitsIncluded ? Number(values.visitsIncluded) : undefined,
          notes: values.notes,
        },
      },
      { toastLoadingMessage: 'Updating contract...', toastSuccessMessage: 'Contract updated successfully' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Edit Contract"
      description={`Update the term for ${contract?.number || 'this contract'}`}
      maxWidth="sm:max-w-[550px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        {canMoveStart ? (
          <FormDatePicker control={control} name="startDate" label="Contract Start Date" placeholder="Select start date" />
        ) : (
          <p className="text-xs text-[#9A9CA3] bg-[#F4F4F2] rounded-lg p-3">
            The term can't change after installation is completed — create a renewal instead.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput control={control} name="expectedSignerName" label="Expected Signer Name" placeholder="e.g. María González" />
          <FormInput control={control} name="signerTitle" label="Signer Title" placeholder="e.g. Director" />
        </div>

        <FormInput control={control} name="visitsIncluded" label="Visits Included" placeholder="e.g. 52" />

        <FormTextarea control={control} name="notes" label="Internal Notes" placeholder="Access codes, special instructions..." rows={3} />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl px-5">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6">
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
