import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect, SelectItem, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IPoolEquipmentItem } from '@/types';
import { useCreateEquipmentMutation, useUpdateEquipmentMutation } from '@/redux/features/pools/poolsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  poolId: string;
  equipment: IPoolEquipmentItem | null;
  open: boolean;
  onClose: () => void;
}

interface FormValues {
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  condition: 'GOOD' | 'AGEING' | 'POOR';
  notes: string;
}

export default function EquipmentFormModal({ poolId, equipment, open, onClose }: Props) {
  const [createEquipment, { isLoading: isCreating }] = useCreateEquipmentMutation();
  const [updateEquipment, { isLoading: isUpdating }] = useUpdateEquipmentMutation();
  const isEditing = !!equipment;

  const form = useForm<FormValues>({
    defaultValues: { type: '', brand: '', model: '', serialNumber: '', condition: 'GOOD', notes: '' },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        equipment
          ? {
              type: equipment.type,
              brand: equipment.brand || '',
              model: equipment.model || '',
              serialNumber: equipment.serialNumber || '',
              condition: equipment.condition,
              notes: equipment.notes || '',
            }
          : { type: '', brand: '', model: '', serialNumber: '', condition: 'GOOD', notes: '' }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, equipment]);

  const handleSubmit = async (values: FormValues) => {
    if (isEditing && equipment) {
      const res = await tryCatchWrapper(
        updateEquipment,
        { params: { id: equipment._id }, body: { condition: values.condition, notes: values.notes || undefined } },
        { toastLoadingMessage: 'Saving...', toastSuccessMessage: 'Equipment updated' }
      );
      if (res?.success) onClose();
      return;
    }
    const res = await tryCatchWrapper(
      createEquipment,
      {
        body: {
          poolId,
          type: values.type,
          brand: values.brand || undefined,
          model: values.model || undefined,
          serialNumber: values.serialNumber || undefined,
          condition: values.condition,
          notes: values.notes || undefined,
        },
      },
      { toastLoadingMessage: 'Adding...', toastSuccessMessage: 'Equipment added' }
    );
    if (res?.success) onClose();
  };

  const isLoading = isCreating || isUpdating;

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={isEditing ? 'Edit equipment' : 'Add equipment'}
      maxWidth="sm:max-w-[460px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-3.5">
        <FormInput control={form.control} name="type" label="Type" placeholder="e.g. Pump" disabled={isEditing} inputClassName="h-10 text-xs" />
        <div className="grid grid-cols-2 gap-3">
          <FormInput control={form.control} name="brand" label="Brand" disabled={isEditing} inputClassName="h-10 text-xs" />
          <FormInput control={form.control} name="model" label="Model" disabled={isEditing} inputClassName="h-10 text-xs" />
        </div>
        <FormInput
          control={form.control}
          name="serialNumber"
          label="Serial number"
          disabled={isEditing}
          inputClassName="h-10 text-xs"
        />
        <FormSelect control={form.control} name="condition" label="Condition" triggerClassName="h-10 text-xs">
          <SelectItem value="GOOD">Good</SelectItem>
          <SelectItem value="AGEING">Ageing</SelectItem>
          <SelectItem value="POOR">Poor</SelectItem>
        </FormSelect>
        <FormTextarea control={form.control} name="notes" label="Notes" rows={2} inputClassName="text-xs" />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="text-xs h-9 px-4">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="text-xs h-9 px-5 bg-[#1668D6] hover:bg-[#1254AD] text-white cursor-pointer">
            {isEditing ? 'Save' : 'Add'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
