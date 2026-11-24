import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { SelectItem } from '@/Components/ui/select';
import { Button } from '@/Components/ui/button';
import { IStaffMember } from '@/types';
import { useUpdateStaffMutation } from '@/redux/features/staff/staffApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface EditStaffFormValues {
  name: string;
  phone: string;
  role: 'MANAGER' | 'BACK_OFFICE';
}

interface EditStaffModalProps {
  open: boolean;
  onClose: () => void;
  staff: IStaffMember | null;
}

export default function EditStaffModal({ open, onClose, staff }: EditStaffModalProps) {
  const [updateStaff, { isLoading }] = useUpdateStaffMutation();

  const form = useForm<EditStaffFormValues>({
    defaultValues: { name: '', phone: '', role: 'MANAGER' },
  });

  const { control, reset, watch } = form;
  const watchedName = watch('name');

  useEffect(() => {
    if (staff) {
      reset({
        name: staff.name,
        phone: staff.phone || '',
        role: staff.role === 'ADMIN' ? 'MANAGER' : staff.role,
      });
    }
  }, [staff, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (values: EditStaffFormValues) => {
    if (!staff || !values.name.trim()) return;

    const res = await tryCatchWrapper(
      updateStaff,
      {
        params: { id: staff._id },
        body: { name: values.name.trim(), phone: values.phone.trim() || undefined, role: values.role },
      },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: 'Staff member updated' }
    );
    if (res?.success) handleClose();
  };

  if (!staff) return null;

  const canSubmit = watchedName?.trim().length > 0;

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
      title="Edit staff member"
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

        <div>
          <label className="text-xs font-medium text-[#6B6D75] block mb-1.5">Email address</label>
          <div className="bg-[#F5F5F5] rounded-xl py-3 px-3.5 text-sm text-[#9A9CA3]">{staff.email}</div>
          <p className="text-[11px] text-[#9A9CA3] mt-1">Email can't be changed here.</p>
        </div>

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
            {isLoading ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
