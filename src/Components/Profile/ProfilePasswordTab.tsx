import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormPassword } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { toast } from 'sonner';
// import { useChangePasswordMutation } from '@/redux/features/profile/profileApi';
// import tryCatchWrapper from '@/utils/asyncHandler';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfilePasswordTab() {
  // TODO: wire to useChangePasswordMutation once the endpoint exists.
  // const [changePassword, { isLoading }] = useChangePasswordMutation();

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onChange',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { formState, watch, reset } = form;
  const { isValid } = formState;
  const currentPassword = watch('currentPassword');
  const newPassword = watch('newPassword');
  const confirmPassword = watch('confirmPassword');

  const hasEnteredValues = Boolean(currentPassword && newPassword && confirmPassword);
  const isSubmitEnabled = hasEnteredValues && isValid;

  const onSubmit = async (_values: PasswordFormValues) => {
    /*
    const res = await tryCatchWrapper(
      changePassword,
      {
        body: {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        },
      },
      { toastLoadingMessage: "Updating password..." }
    );
    if (res?.success) {
      toast.success("Password updated successfully");
      reset();
    }
    */
    toast.success('Password updated successfully');
    reset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#E8E8E4]">
        <h2 className="text-base font-semibold text-[#101828]">Change password</h2>
      </div>

      <ReuseableForm form={form} onSubmit={onSubmit} className="space-y-0">
        <div className="p-6 space-y-4">
          <FormPassword
            control={form.control}
            name="currentPassword"
            label={<span className="text-sm font-normal text-[#344054]">Current password</span>}
            placeholder="••••••••"
            inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
          />

          <FormPassword
            control={form.control}
            name="newPassword"
            label={<span className="text-sm font-normal text-[#344054]">New password</span>}
            placeholder="••••••••"
            inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
          />

          <FormPassword
            control={form.control}
            name="confirmPassword"
            label={<span className="text-sm font-normal text-[#344054]">Confirm new password</span>}
            placeholder="••••••••"
            inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
          />
        </div>

        <div className="px-6 py-4 bg-[#FAFAFA] border-t border-[#E8E8E4] flex items-center justify-end">
          <button
            type="submit"
            disabled={!isSubmitEnabled}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${isSubmitEnabled
                ? 'bg-[#1668D6] hover:bg-[#1255b0] text-white cursor-pointer shadow-sm'
                : 'bg-[#F2F4F7] text-[#98A2B3] cursor-not-allowed'
              }`}
          >
            Update password
          </button>
        </div>
      </ReuseableForm>
    </div>
  );
}

