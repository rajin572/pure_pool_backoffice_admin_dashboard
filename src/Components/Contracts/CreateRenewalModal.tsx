import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IContract } from '@/types';
import { useCreateRenewalMutation } from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface FormValues {
  total: string;
  visitsIncluded: string;
  terms: string;
}

interface Props {
  contract: IContract | null;
  onClose: () => void;
}

export default function CreateRenewalModal({ contract, onClose }: Props) {
  const [createRenewal, { isLoading }] = useCreateRenewalMutation();
  const form = useForm<FormValues>({ defaultValues: { total: '', visitsIncluded: '', terms: '' } });
  const { control, reset } = form;

  useEffect(() => {
    if (contract) {
      reset({
        total: String(contract.lockedPrice || ''),
        visitsIncluded: contract.visitsIncluded != null ? String(contract.visitsIncluded) : '',
        terms: '',
      });
    }
  }, [contract, reset]);

  if (!contract) return null;

  const handleSubmit = async (values: FormValues) => {
    const res = await tryCatchWrapper(
      createRenewal,
      {
        body: {
          previousContractId: contract._id,
          total: Number(values.total),
          visitsIncluded: values.visitsIncluded ? Number(values.visitsIncluded) : undefined,
          terms: values.terms || undefined,
        },
      },
      { toastLoadingMessage: 'Creating renewal...', toastSuccessMessage: 'Renewal created — sent to the customer to sign' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={!!contract}
      onOpenChange={(v) => !v && onClose()}
      title="Create renewal contract"
      description={`Renew ${contract.number || 'this contract'} for another year`}
      maxWidth="sm:max-w-[480px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <FormInput control={control} name="total" type="number" label="Annual value (€)" placeholder="e.g. 2640" />
        <FormInput control={control} name="visitsIncluded" type="number" label="Visits included" placeholder="e.g. 26" />
        <FormTextarea control={control} name="terms" label="Terms (optional)" rows={3} />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl px-5">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6">
            {isLoading ? 'Creating...' : 'Create renewal'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
