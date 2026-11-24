import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { SelectItem } from '@/Components/ui/select';
import { Button } from '@/Components/ui/button';
import { useInviteStaffMutation } from '@/redux/features/staff/staffApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface AddStaffFormValues {
  name: string;
  email: string;
  phone: string;
  role: 'MANAGER' | 'BACK_OFFICE';
}

interface AddStaffModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddStaffModal({ open, onClose }: AddStaffModalProps) {
  const [inviteStaff, { isLoading }] = useInviteStaffMutation();

  const form = useForm<AddStaffFormValues>({
    defaultValues: { name: '', email: '', phone: '', role: 'MANAGER' },
  });

  const { control, reset, watch } = form;
  const watchedName = watch('name');
  const watchedEmail = watch('email');

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (values: AddStaffFormValues) => {
    if (!values.name.trim() || !values.email.trim()) return;

    const res = await tryCatchWrapper(
      inviteStaff,
      {
        body: {
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || undefined,
          role: values.role,
        },
      },
      { toastLoadingMessage: 'Sending invite...', toastSuccessMessage: 'Staff invited successfully' }
    );
    if (res?.success) handleClose();
  };

  const canSubmit = watchedName?.trim().length > 0 && watchedEmail?.trim().length > 0;

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
      title="Invite staff member"
      maxWidth="sm:max-w-[480px]"
      showXCloseButton={true}
      contentClassName="max-h-[85vh] overflow-y-auto px-6 py-2"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          control={control}
          name="name"
          label="Full name"
          placeholder="Full name"
          inputClassName="bg-[#F5F5F5]! border-0! rounded-xl! py-3! text-sm! text-[#1A1A1E]! placeholder:text-[#9A9CA3]! shadow-none!"
        />

        <FormInput
          control={control}
          name="email"
          type="email"
          label="Email address"
          placeholder="name@example.com"
          inputClassName="bg-[#F5F5F5]! border-0! rounded-xl! py-3! text-sm! text-[#1A1A1E]! placeholder:text-[#9A9CA3]! shadow-none!"
        />

        <FormInput
          control={control}
          name="phone"
          label="Phone"
          placeholder="+34 600 000 000"
          inputClassName="bg-[#F5F5F5]! border-0! rounded-xl! py-3! text-sm! text-[#1A1A1E]! placeholder:text-[#9A9CA3]! shadow-none!"
        />

        <FormSelect
          control={control}
          name="role"
          label="Role"
          placeholder="Select role"
          triggerClassName="bg-[#F5F5F5]! border-0! rounded-xl! py-3! text-sm! text-[#1A1A1E]! shadow-none!"
        >
          <SelectItem value="MANAGER">Manager</SelectItem>
          <SelectItem value="BACK_OFFICE">Back Office</SelectItem>
        </FormSelect>

        <p className="text-xs text-[#8C8E96]">
          They'll get an email with a 48-hour invitation link to set their password.
        </p>

        <div className="flex items-center justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            className="rounded-xl px-5 py-2.5 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-sm font-medium border-0 shadow-none cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit || isLoading}
            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition-colors shadow-none ${
              canSubmit ? 'bg-[#1668D6] hover:bg-[#1255B0] text-white cursor-pointer' : 'bg-[#C6E1FD] text-white cursor-not-allowed'
            }`}
          >
            {isLoading ? 'Sending...' : 'Send invite'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
