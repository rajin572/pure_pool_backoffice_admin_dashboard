import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect, SelectItem } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { ITechnicianProfile, TTechnicianKind } from '@/types';
import { useUpdateTechnicianMutation } from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface EditTechnicianFormValues {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  employeeNumber: string;
  area: string;
  kind: TTechnicianKind;
}

interface EditTechnicianModalProps {
  open: boolean;
  onClose: () => void;
  technician: ITechnicianProfile;
}

export default function EditTechnicianModal({ open, onClose, technician }: EditTechnicianModalProps) {
  const [updateTechnician, { isLoading }] = useUpdateTechnicianMutation();

  const defaults = (t: ITechnicianProfile): EditTechnicianFormValues => ({
    name: t.userId?.name || '',
    email: t.userId?.email || '',
    phone: t.userId?.phone || '',
    speciality: t.specialties?.join(', ') || '',
    employeeNumber: t.employeeCode || '',
    area: t.area || '',
    kind: t.kind || 'TECHNICIAN',
  });

  const form = useForm<EditTechnicianFormValues>({ defaultValues: defaults(technician) });
  const { control, reset } = form;

  useEffect(() => {
    if (technician && open) reset(defaults(technician));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [technician, open, reset]);

  const handleSubmit = async (values: EditTechnicianFormValues) => {
    const res = await tryCatchWrapper(
      updateTechnician,
      {
        params: { id: technician._id },
        body: {
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || undefined,
          specialties: values.speciality
            ? values.speciality.split(',').map((s) => s.trim()).filter(Boolean)
            : undefined,
          employeeCode: values.employeeNumber.trim() || undefined,
          area: values.area.trim() || undefined,
          kind: values.kind,
        },
      },
      { toastLoadingMessage: 'Saving changes...', toastSuccessMessage: 'Technician updated successfully' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title="Edit details"
      description={technician.userId?.name}
      maxWidth="sm:max-w-[480px]"
    >
      <div className="space-y-4">
        <ReuseableForm<EditTechnicianFormValues> form={form} onSubmit={handleSubmit} className="space-y-4 pt-1">
          <FormInput
            control={control}
            name="name"
            label="Full name"
            placeholder="e.g. Carlos Martínez"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormInput
            control={control}
            name="email"
            label="Email"
            type="email"
            placeholder="e.g. carlos.martinez@purepool.com"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormInput
            control={control}
            name="phone"
            label="Phone"
            placeholder="e.g. +34 611 234 567"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormSelect control={control} name="kind" label="Role" triggerClassName="h-10 text-xs border-[#E4E4E7] rounded-lg">
            <SelectItem value="TECHNICIAN">Technician — regular visits</SelectItem>
            <SelectItem value="INSTALLER">Installer — installations</SelectItem>
          </FormSelect>

          <FormInput
            control={control}
            name="speciality"
            label="Speciality"
            placeholder="e.g. Saltwater, heat pumps"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormInput
            control={control}
            name="employeeNumber"
            label="Employee number"
            placeholder="e.g. PT-014"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormInput
            control={control}
            name="area"
            label="Area"
            placeholder="e.g. Madrid Norte"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <div className="flex flex-col-reverse sm:flex-row items-center sm:justify-end gap-2 sm:gap-3 pt-3 border-t border-[#F0F0F2]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full sm:w-auto h-9 px-5 rounded-lg text-xs font-medium text-[#4A4B53] border-[#E4E4E7] hover:bg-[#F5F5F7] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto h-9 px-5 rounded-lg text-xs font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white cursor-pointer"
            >
              {isLoading ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </ReuseableForm>
      </div>
    </ReusableModal>
  );
}
