import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormPassword } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { baseApi } from '@/redux/api/baseApi';
import { clearAuth } from '@/redux/features/auth/authSlice';
import { useChangePasswordMutation } from '@/redux/features/profile/profileApi';
import { useAppDispatch } from '@/redux/hooks';
import { clearAuthTokens } from '@/utils/authStorage';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

// The backend's rule for passwords on register / reset / change.
const PASSWORD_MIN = 12;
const PASSWORD_MAX = 72;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
      .max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters`),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Choose a password you have not used here',
    path: ['newPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfilePasswordTab() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onChange',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { formState, watch } = form;
  const { isValid } = formState;
  const hasEnteredValues = Boolean(watch('currentPassword') && watch('newPassword') && watch('confirmPassword'));
  const isSubmitEnabled = hasEnteredValues && isValid && !isLoading;

  const onSubmit = async (values: PasswordFormValues) => {
    const res = await tryCatchWrapper(
      changePassword,
      { body: { currentPassword: values.currentPassword, newPassword: values.newPassword } },
      { toastLoadingMessage: 'Updating password...', showToast: true, toastSuccessMessage: 'Password changed' },
    );
    if (!res?.success) return; // e.g. "Wrong current password": stay here so it can be retyped

    // The backend ended every session (all devices), so this one is over too.
    clearAuthTokens();
    dispatch(clearAuth());
    dispatch(baseApi.util.resetApiState());
    toast.success('Password changed. Please sign in again.');
    navigate('/sign-in', { replace: true });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#E8E8E4]">
        <h2 className="text-base font-semibold text-[#101828]">Change password</h2>
        <p className="mt-1 text-sm text-[#6B6D75]">
          Use {PASSWORD_MIN}–{PASSWORD_MAX} characters. You will be signed out on every device and sign in again with the new password.
        </p>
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
            {isLoading ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </ReuseableForm>
    </div>
  );
}
