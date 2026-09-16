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
import { TECHNICIAN_AREAS } from './data';

// TODO: wire to useCreateTechnicianMutation once the endpoint exists.
/*
import { useCreateTechnicianMutation } from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface CreateTechnicianFormValues {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  employeeNumber: string;
  area: string;
  startDate?: Date;
  notes?: string;
}

interface CreateTechnicianModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (newTech: any) => void;
}

export default function CreateTechnicianModal({
  open,
  onClose,
  onCreated,
}: CreateTechnicianModalProps) {
  // TODO: wire to useCreateTechnicianMutation once the endpoint exists.
  /*
  const [createTechnician, { isLoading }] = useCreateTechnicianMutation();
  */
  const isLoading = false;

  const form = useForm<CreateTechnicianFormValues>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      speciality: '',
      employeeNumber: '',
      area: 'Madrid Norte',
      notes: '',
    },
  });

  const { control, reset } = form;

  const handleSubmit = async (values: CreateTechnicianFormValues) => {
    // TODO: wire to useCreateTechnicianMutation once the endpoint exists.
    /*
    const payload: ICreateTechnicianPayload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      speciality: values.speciality,
      employeeNumber: values.employeeNumber,
      area: values.area,
      startDate: values.startDate ? values.startDate.toISOString() : undefined,
      notes: values.notes,
    };

    const res = await tryCatchWrapper(
      createTechnician,
      { body: payload },
      { toastLoadingMessage: 'Creating technician...', toastSuccessMessage: 'Technician created successfully' }
    );
    if (res?.success) {
      reset();
      onCreated?.(res.data);
      onClose();
    }
    */

    reset();
    onCreated?.(values);
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title="New technician"
      description="Add a new member to the technician team."
      maxWidth="sm:max-w-[500px]"
    >
      <div className="space-y-4">
        <ReuseableForm<CreateTechnicianFormValues>
          form={form}
          onSubmit={handleSubmit}
          className="space-y-3.5 pt-1"
        >
          <FormInput
            control={control}
            name="name"
            label="Full name"
            placeholder="e.g. Carlos Martínez"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="e.g. carlos@purepool.com"
              inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />
            <FormInput
              control={control}
              name="phone"
              label="Phone"
              placeholder="e.g. +34 611 234 567"
              inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormSelect
              control={control}
              name="area"
              label="Area"
              placeholder="Select area"
              triggerClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            >
              {TECHNICIAN_AREAS.map((area) => (
                <SelectItem key={area} value={area} className="text-xs">
                  {area}
                </SelectItem>
              ))}
            </FormSelect>

            <FormDatePicker
              control={control}
              name="startDate"
              label="Start date"
              placeholder="Select date"
              triggerClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />
          </div>

          <FormTextarea
            control={control}
            name="notes"
            label="Notes (Optional)"
            placeholder="Add any internal notes..."
            inputClassName="text-xs border-[#E4E4E7] rounded-lg resize-none min-h-[70px]"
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
              className="w-full sm:w-auto h-9 px-5 rounded-lg text-xs font-medium bg-[#1668D6] hover:bg-[#1254AD] text-white cursor-pointer"
            >
              {isLoading ? 'Creating...' : 'Add technician'}
            </Button>
          </div>
        </ReuseableForm>
      </div>
    </ReusableModal>
  );
}
