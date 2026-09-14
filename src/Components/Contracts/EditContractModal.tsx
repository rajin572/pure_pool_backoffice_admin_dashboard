import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import {
  ReuseableForm,
  FormInput,
  FormSelect,
  SelectItem,
  FormDatePicker,
  FormTextarea,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IContractItem } from '@/types';
import { PLAN_INCLUSIONS } from './data';

// TODO: wire to useUpdateContractMutation once the endpoint exists.
/*
import { useUpdateContractMutation } from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface EditContractFormValues {
  customer: string;
  poolName: string;
  plan: string;
  value: string;
  visitsPerYear: string;
  startDate?: Date;
  endDate?: Date;
  signerName: string;
  notes: string;
}

interface EditContractModalProps {
  open: boolean;
  onClose: () => void;
  contract?: IContractItem | null;
  onUpdated?: (updated: IContractItem) => void;
}

export default function EditContractModal({
  open,
  onClose,
  contract,
  onUpdated,
}: EditContractModalProps) {
  // TODO: wire to useUpdateContractMutation once the endpoint exists.
  /*
  const [updateContract, { isLoading }] = useUpdateContractMutation();
  */
  const isLoading = false;

  const form = useForm<EditContractFormValues>({
    defaultValues: {
      customer: '',
      poolName: '',
      plan: 'Elite',
      value: '',
      visitsPerYear: '52',
      startDate: new Date(),
      endDate: new Date(),
      signerName: '',
      notes: '',
    },
  });

  const { control, reset, watch, setValue } = form;
  const currentPlan = watch('plan');

  useEffect(() => {
    if (contract) {
      reset({
        customer: contract.customer || '',
        poolName: contract.poolName || '',
        plan: contract.plan || 'Elite',
        value: contract.value || '',
        visitsPerYear: String(contract.visitsPerYear || 52),
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        signerName: contract.signature?.signedBy || '',
        notes: contract.notes || '',
      });
    }
  }, [contract, reset]);

  useEffect(() => {
    if (currentPlan === 'Elite') {
      setValue('value', '€4,400/year');
      setValue('visitsPerYear', '52');
    } else if (currentPlan === 'Pro') {
      setValue('value', '€2,640/year');
      setValue('visitsPerYear', '26');
    } else if (currentPlan === 'Essential') {
      setValue('value', '€880/year');
      setValue('visitsPerYear', '12');
    }
  }, [currentPlan, setValue]);

  const handleSubmit = async (values: EditContractFormValues) => {
    if (!contract) return;

    // TODO: wire to useUpdateContractMutation once the endpoint exists.
    /*
    const payload: IUpdateContractPayload = {
      id: contract.id,
      customer: values.customer,
      poolName: values.poolName,
      plan: values.plan,
      value: values.value,
      start: values.startDate ? values.startDate.toLocaleDateString('en-GB') : contract.start,
      end: values.endDate ? values.endDate.toLocaleDateString('en-GB') : contract.end,
      visitsPerYear: Number(values.visitsPerYear) || contract.visitsPerYear,
      includedItems: PLAN_INCLUSIONS[values.plan] || contract.includedItems,
      notes: values.notes,
    };

    const res = await tryCatchWrapper(
      updateContract,
      { body: payload },
      { toastLoadingMessage: 'Updating contract...', toastSuccessMessage: 'Contract updated successfully' }
    );
    if (res?.success) {
      onClose();
      onUpdated?.(res.data?.data);
      return;
    }
    */

    const updatedItem: IContractItem = {
      ...contract,
      customer: values.customer || contract.customer,
      poolName: values.poolName || contract.poolName,
      plan: values.plan,
      value: values.value || contract.value,
      visitsPerYear: Number(values.visitsPerYear) || contract.visitsPerYear,
      includedItems: PLAN_INCLUSIONS[values.plan] || contract.includedItems,
      notes: values.notes,
    };

    onUpdated?.(updatedItem);
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title="Edit Contract"
      description={`Update agreement details for ${contract?.customer || 'contract'}`}
      maxWidth="sm:max-w-[650px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            control={control}
            name="customer"
            label="Customer Name"
            placeholder="e.g. Residencial Las Acacias"
          />
          <FormInput
            control={control}
            name="poolName"
            label="Pool Name / ID"
            placeholder="e.g. Community Pool A"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FormSelect
              control={control}
              name="plan"
              label="Service Plan"
            >
              <SelectItem value="Elite">Elite</SelectItem>
              <SelectItem value="Pro">Pro</SelectItem>
              <SelectItem value="Essential">Essential</SelectItem>
            </FormSelect>
          </div>

          <FormInput
            control={control}
            name="value"
            label="Annual Value"
            placeholder="e.g. €4,400/year"
          />

          <FormInput
            control={control}
            name="visitsPerYear"
            label="Visits / Year"
            placeholder="52"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormDatePicker
            control={control}
            name="startDate"
            label="Contract Start Date"
            placeholder="Select start date"
          />
          <FormDatePicker
            control={control}
            name="endDate"
            label="Contract End Date"
            placeholder="Select end date"
          />
        </div>

        <FormInput
          control={control}
          name="signerName"
          label="Authorized Signer"
          placeholder="e.g. María González (Director)"
        />

        <FormTextarea
          control={control}
          name="notes"
          label="Internal Notes / Special Instructions"
          placeholder="Access codes, pet warnings, chemical restrictions..."
          rows={3}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl px-5"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
