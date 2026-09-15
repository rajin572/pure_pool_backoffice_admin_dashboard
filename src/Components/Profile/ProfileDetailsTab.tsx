import { useState, useRef, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { toast } from 'sonner';
import { INITIAL_USER_PROFILE } from './data';
import { IUserProfile } from '@/types';
// import { useGetProfileQuery, useUpdateProfileMutation } from '@/redux/features/profile/profileApi';
// import tryCatchWrapper from '@/utils/asyncHandler';
// import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

const profileSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  email: z.string().email('Valid email address is required'),
  role: z.string().optional(),
  phone: z.string().min(1, 'Phone number is required'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileDetailsTab() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // TODO: wire to useGetProfileQuery and useUpdateProfileMutation once the endpoint exists.
  // const { data, isFetching } = useGetProfileQuery();
  // const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  const [profile, setProfile] = useState<IUserProfile>(INITIAL_USER_PROFILE);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatar || null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      role: profile.role,
      phone: profile.phone,
    },
  });

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
      toast.success('Photo uploaded successfully');
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    /*
    const formData = new FormData();
    formData.append("data", JSON.stringify({
      name: values.name,
      email: values.email,
      phone: values.phone,
    }));
    if (fileInputRef.current?.files?.[0]) {
      formData.append("avatar", fileInputRef.current.files[0]);
    }
    const res = await tryCatchWrapper(updateProfile, { body: formData }, { toastLoadingMessage: "Saving changes..." });
    if (res?.success) {
      toast.success("Profile updated successfully");
    }
    */
    setProfile((prev) => ({
      ...prev,
      name: values.name,
      email: values.email,
      phone: values.phone,
    }));
    toast.success('Changes saved successfully');
  };

  const handleCancel = () => {
    form.reset({
      name: profile.name,
      email: profile.email,
      role: profile.role,
      phone: profile.phone,
    });
    setAvatarPreview(profile.avatar || null);
    toast.info('Changes reverted');
  };

  return (
    <div className="space-y-6">
      {/* Avatar Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 flex flex-col items-center justify-center">
        <div className="relative">
          {avatarPreview ? (
            <img
              src={avatarPreview}
              alt={profile.name}
              className="w-24 h-24 rounded-full object-cover border border-[#E8E8E4]"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#EBF3FC] flex items-center justify-center text-[#1668D6] text-3xl font-bold tracking-tight">
              {profile.initials || 'LG'}
            </div>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handlePhotoChange}
        />

        <button
          type="button"
          onClick={handlePhotoClick}
          className="mt-3 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
        >
          Change photo
        </button>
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
              placeholder="e.g. laura.garcia@purepool.com"
              inputClassName="bg-white! border-[#D0D5DD]! rounded-xl! py-2.5! text-sm! text-[#101828]!"
            />

            <FormInput
              control={form.control}
              name="role"
              label={<span className="text-sm font-normal text-[#344054]">Role</span>}
              placeholder="Role"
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
              className="px-5 py-2.5 rounded-xl bg-[#F2F4F7] hover:bg-[#E5E7EB] text-[#344054] text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1668D6] hover:bg-[#1255b0] text-white text-sm font-medium transition-colors cursor-pointer shadow-sm"
            >
              Save changes
            </button>
          </div>
        </ReuseableForm>
      </div>
    </div>
  );
}

