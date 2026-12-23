import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormPassword, FormDatePicker, FormTextarea, FormSelect, SelectItem } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { useCreateTechnicianMutation } from '@/redux/features/technicians/techniciansApi';
import { TTechnicianKind } from '@/types';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface CreateTechnicianFormValues {
  name: string;
  email: string;
  password: string;
  phone: string;
  speciality: string;
  employeeNumber: string;
  area: string;
  startDate?: Date;
  notes?: string;
  kind: TTechnicianKind;
}

interface CreateTechnicianModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateTechnicianModal({ open, onClose }: CreateTechnicianModalProps) {
  const [createTechnician, { isLoading }] = useCreateTechnicianMutation();

  const form = useForm<CreateTechnicianFormValues>({
    defaultValues: { name: '', email: '', password: '', phone: '', speciality: '', employeeNumber: '', area: '', notes: '', kind: 'TECHNICIAN' },
  });

  const { control, reset } = form;

  const handleSubmit = async (values: CreateTechnicianFormValues) => {
    // Optional; when set it must meet the backend's limits for `password`.
    const password = values.password;
    if (password && (password.length < 12 || password.length > 72)) {
      form.setError('password', { message: 'Use 12 to 72 characters' });
      return;
    }
    const res = await tryCatchWrapper(
      createTechnician,
      {
        body: {
          name: values.name.trim(),
          email: values.email.trim(),
          password: password || undefined,
          phone: values.phone.trim() || undefined,
          specialties: values.speciality
            ? values.speciality.split(',').map((s) => s.trim()).filter(Boolean)
            : undefined,
          employeeCode: values.employeeNumber.trim() || undefined,
          area: values.area.trim() || undefined,
          kind: values.kind,
          startDate: values.startDate ? values.startDate.toISOString() : undefined,
          notes: values.notes?.trim() || undefined,
        },
      },
      { toastLoadingMessage: 'Creating technician...', toastSuccessMessage: 'Technician created' }
    );
    if (res?.success) {
      reset();
      onClose();
    }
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
        <ReuseableForm<CreateTechnicianFormValues> form={form} onSubmit={handleSubmit} className="space-y-3.5 pt-1">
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
              autoComplete="off"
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

          <FormSelect control={control} name="kind" label="Role" triggerClassName="h-10 text-xs border-[#E4E4E7] rounded-lg">
            <SelectItem value="TECHNICIAN">Technician — regular visits</SelectItem>
            <SelectItem value="INSTALLER">Installer — installations</SelectItem>
          </FormSelect>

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
              placeholder="Auto-generated if left blank"
              inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormInput
              control={control}
              name="area"
              label="Area"
              placeholder="e.g. Madrid Norte"
              inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />

            <FormDatePicker
              control={control}
              name="startDate"
              label="Start date"
              placeholder="Select date"
              triggerClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
            />
          </div>

          <FormPassword
            control={control}
            name="password"
            label="Password (Optional)"
            placeholder="12 to 72 characters"
            autoComplete="new-password"
            inputClassName="h-10 text-xs border-[#E4E4E7] rounded-lg"
          />

          <FormTextarea
            control={control}
            name="notes"
            label="Notes (Optional)"
            placeholder="Add any internal notes..."
            inputClassName="text-xs border-[#E4E4E7] rounded-lg resize-none min-h-[70px]"
          />

          <p className="text-xs text-[#8C8E96]">
            Optional. If you set a password, give it to the technician with the email. If you leave it empty, the technician gets the company's default password (set on the server), or a setup code by email when the server has none. They can change it in the app.
          </p>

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
