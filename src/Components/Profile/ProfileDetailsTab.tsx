import { useEffect, useRef, useState, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { useGetMeQuery } from '@/redux/features/auth/authApi';
import { useUpdateProfileMutation } from '@/redux/features/profile/profileApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { uploadFiles } from '@/utils/apiFiles';
import { roleLabel } from '@/utils/session';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import type { ISessionUser } from '@/types';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string(),
  role: z.string(),
  phone: z.string().trim(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

const valuesOf = (user: ISessionUser): ProfileFormValues => ({
  name: user.name,
  email: user.email,
  role: roleLabel(user.role),
  phone: user.phone ?? '',
});

/** The editable form. It only mounts once GET /auth/me has answered, so it never shows placeholders as data. */
function ProfileDetailsForm({ user }: { user: ISessionUser }) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: valuesOf(user),
  });

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG or WebP images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('The photo is larger than 8 MB.');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values: ProfileFormValues) => {
    const nameChanged = values.name.trim() !== user.name;
    const phoneChanged = values.phone.trim() !== (user.phone ?? '');
    if (!nameChanged && !phoneChanged && !avatarFile) {
      toast.info('Nothing to save');
      return;
    }

    let avatarUrl: string | undefined;
    if (avatarFile) {
      setIsUploading(true);
      try {
        avatarUrl = (await uploadFiles([avatarFile]))[0]?.url;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'The photo could not be uploaded.');
        return;
      } finally {
        setIsUploading(false);
      }
    }

    const res = await tryCatchWrapper(
      updateProfile,
      {
        body: {
          ...(nameChanged ? { name: values.name.trim() } : {}),
          ...(phoneChanged ? { phone: values.phone.trim() } : {}),
          ...(avatarUrl ? { avatarUrl } : {}),
        },
      },
      { toastLoadingMessage: 'Saving changes...', toastSuccessMessage: 'Profile updated' },
    );
    if (res?.success) {
      setAvatarFile(null);
      setAvatarPreview(null);
      form.reset({ ...values, name: values.name.trim(), phone: values.phone.trim() });
    }
  };

  const handleCancel = () => {
    form.reset(valuesOf(user));
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const shownAvatar = avatarPreview ?? (user.avatarUrl ? resolveImageUrl(user.avatarUrl) : null);
  const isBusy = isUpdating || isUploading;

  return (
    <div className="space-y-6">
      {/* Avatar Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 flex flex-col items-center justify-center">
        <div className="relative">
          {shownAvatar ? (
            <img
              src={shownAvatar}
              alt={user.name}
              className="w-24 h-24 rounded-full object-cover border border-[#E8E8E4]"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#EBF3FC] flex items-center justify-center text-[#1668D6] text-3xl font-bold tracking-tight">
              {initialsOf(user.name) || '?'}
            </div>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handlePhotoChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
        >
          Change photo
        </button>
        {avatarFile && <p className="mt-1 text-xs text-[#6B6D75]">New photo selected. Save changes to apply it.</p>}
      </div>

      {/* Personal Details Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8E8E4]">
          <h2 className="text-base font-semibold text-[#101828]">Personal details</h2>
        </div>

        <ReuseableForm form={form} onSubmit={onSubmit} className="space-y-0">
          <div className="p-6 space-y-4">
            <FormInput
              control={form.control}
              name="name"
              label={<span className="text-sm font-normal text-[#344054]">Full name</span>}
              placeholder="e.g. Laura García"
              inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
            />

            <FormInput
              control={form.control}
              name="email"
              label={<span className="text-sm font-normal text-[#344054]">Email</span>}
              disabled
              inputClassName="bg-[#F2F4F7]! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#6B6D75]! cursor-not-allowed!"
            />

            <FormInput
              control={form.control}
              name="role"
              label={<span className="text-sm font-normal text-[#344054]">Role</span>}
              disabled
              inputClassName="bg-[#F2F4F7]! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#6B6D75]! cursor-not-allowed!"
            />

            <FormInput
              control={form.control}
              name="phone"
              label={<span className="text-sm font-normal text-[#344054]">Phone</span>}
              placeholder="e.g. +34 611 000 111"
              inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
            />
          </div>

          <div className="px-6 py-4 bg-[#FAFAFA] border-t border-[#E8E8E4] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isBusy}
              className="px-5 py-2.5 rounded-xl bg-[#F2F4F7] hover:bg-[#E5E7EB] text-[#344054] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="px-5 py-2.5 rounded-xl bg-[#1668D6] hover:bg-[#1255b0] text-white text-sm font-medium transition-colors cursor-pointer shadow-sm disabled:opacity-60"
            >
              {isBusy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </ReuseableForm>
      </div>
    </div>
  );
}

export default function ProfileDetailsTab() {
  const { data, isLoading, isError, error, refetch } = useGetMeQuery();

  if (isLoading) {
    return (
      <div className="h-64">
        <SpinLoader />
      </div>
    );
  }

  const user = data?.data;
  if (isError || !user) {
    const message =
      (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message ??
      "We couldn't load your profile.";
    return (
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 text-center">
        <p className="text-sm text-[#344054]">{message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  return <ProfileDetailsForm user={user} />;
}
