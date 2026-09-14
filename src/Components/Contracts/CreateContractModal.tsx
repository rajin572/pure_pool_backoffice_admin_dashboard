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

// TODO: wire to useCreateContractMutation once the endpoint exists.
/*
import { useCreateContractMutation } from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface CreateContractFormValues {
  customer: string;
  poolName: string;
  plan: string;
  value: string;
  visitsPerYear: string;
  startDate?: Date;
  endDate?: Date;
  signerName: string;
  signerRole: string;
  notes: string;
}

interface CreateContractModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (newContract: IContractItem) => void;
}

export default function CreateContractModal({
  open,
  onClose,
  onCreated,
}: CreateContractModalProps) {
  // TODO: wire to useCreateContractMutation once the endpoint exists.
  /*
  const [createContract, { isLoading }] = useCreateContractMutation();
  */
  const isLoading = false;

  const form = useForm<CreateContractFormValues>({
    defaultValues: {
      customer: '',
      poolName: '',
      plan: 'Elite',
      value: '€4,400/year',
      visitsPerYear: '52',
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      signerName: '',
      signerRole: 'Director',
      notes: '',
    },
  });

  const { control, reset, watch, setValue } = form;
  const currentPlan = watch('plan');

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

  const handleSubmit = async (values: CreateContractFormValues) => {
    // TODO: wire to useCreateContractMutation once the endpoint exists.
    /*
    const payload: ICreateContractPayload = {
      customer: values.customer,
      poolName: values.poolName,
      plan: values.plan,
      value: values.value,
      start: values.startDate ? values.startDate.toLocaleDateString('en-GB') : '',
      end: values.endDate ? values.endDate.toLocaleDateString('en-GB') : '',
      visitsPerYear: Number(values.visitsPerYear) || 52,
      status: 'Active',
      includedItems: PLAN_INCLUSIONS[values.plan] || [],
      signerName: values.signerName,
      signerRole: values.signerRole,
      notes: values.notes,
    };

    const res = await tryCatchWrapper(
      createContract,
      { body: payload },
      { toastLoadingMessage: 'Creating contract...', toastSuccessMessage: 'Contract created successfully' }
    );
    if (res?.success) {
      reset();
      onClose();
      onCreated?.(res.data?.data);
      return;
    }
    */

    const mockCreated: IContractItem = {
      id: `c-${Date.now()}`,
      customer: values.customer || 'New Customer',
      poolName: values.poolName || 'Main Pool',
      plan: values.plan,
      value: values.value,
      start: values.startDate
        ? values.startDate.toLocaleDateString('en-GB')
        : '01/01/2026',
      end: values.endDate
        ? values.endDate.toLocaleDateString('en-GB')
        : '31/12/2026',
      daysLeft: '365 days',
      status: 'Active',
      visitsPerYear: Number(values.visitsPerYear) || 52,
      includedItems: PLAN_INCLUSIONS[values.plan] || PLAN_INCLUSIONS.Elite,
      signature: {
        status: 'Signed',
        signedBy: values.signerName
          ? `${values.signerName} (${values.signerRole || 'Signer'})`
          : 'Customer Signature',
        signedDate: new Date().toLocaleDateString('en-GB'),
      },
      keyDates: [
        {
          label: 'Contract start',
          date: values.startDate
            ? values.startDate.toLocaleDateString('en-GB')
            : '01/01/2026',
          status: 'completed',
        },
        {
          label: `Signed by ${values.signerName || 'Customer'}`,
          date: new Date().toLocaleDateString('en-GB'),
          status: 'completed',
        },
        {
          label: 'Contract end',
          date: values.endDate
            ? values.endDate.toLocaleDateString('en-GB')
            : '31/12/2026',
          status: 'pending',
        },
      ],
      remainingDaysText: '365 days remaining',
      notes: values.notes,
    };

    onCreated?.(mockCreated);
    reset();
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title="Create New Contract"
      description="Create and register a new service agreement for a customer"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            control={control}
            name="signerName"
            label="Authorized Signer Name"
            placeholder="e.g. María González"
          />
          <FormInput
            control={control}
            name="signerRole"
            label="Signer Role / Title"
            placeholder="e.g. Director / Property Owner"
          />
        </div>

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
            {isLoading ? 'Creating...' : 'Create Contract'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
