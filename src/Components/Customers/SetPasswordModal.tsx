import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, RefreshCw } from 'lucide-react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useSetCustomerPasswordMutation } from '@/redux/features/customers/customersApi';

// No look-alike characters (0/O, 1/l/I), so it can be read out over the phone.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const generate = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
};

interface Props {
  customer: { _id: string; name: string; email: string };
  onClose: () => void;
}

/**
 * Client document, 22 December 2026, item 6: the office cannot see a customer's password (it is
 * stored as a hash), so an admin or manager sets a new one here and gives it to the customer.
 */
export default function SetPasswordModal({ customer, onClose }: Props) {
  const [password, setPassword] = useState(generate);
  const [setCustomerPassword, { isLoading }] = useSetCustomerPasswordMutation();
  const valid = password.length >= 12 && password.length <= 72;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy; select the text and copy it by hand');
    }
  };

  const handleSave = async () => {
    const res = await tryCatchWrapper(
      setCustomerPassword,
      { params: { id: customer._id }, body: { password } },
      { toastLoadingMessage: 'Saving password...', toastSuccessMessage: 'New password saved' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Set a new password"
      description={`For ${customer.name}. Passwords are stored encrypted, so nobody can see the current one.`}
      maxWidth="sm:max-w-[520px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!valid || isLoading}>
            Save password
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">Username (sign-in email)</span>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E8E4] bg-[#F9F9F8] px-3 h-10">
            <span className="text-sm text-[#1A1A1E] truncate">{customer.email}</span>
            <button type="button" onClick={() => copy(customer.email)} className="text-[#6B6D75] hover:text-[#16171A] cursor-pointer" title="Copy">
              <Copy size={15} />
            </button>
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">New password</span>
          <div className="flex items-center gap-2">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              spellCheck={false}
              translate="no"
              className="flex-1 h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm font-mono text-[#1A1A1E] outline-none focus:border-[#1668D6]"
            />
            <button type="button" onClick={() => setPassword(generate())} className="h-10 w-10 flex items-center justify-center rounded-lg border border-[#E8E8E4] text-[#6B6D75] hover:text-[#16171A] cursor-pointer" title="Generate another">
              <RefreshCw size={15} />
            </button>
            <button type="button" onClick={() => copy(password)} className="h-10 w-10 flex items-center justify-center rounded-lg border border-[#E8E8E4] text-[#6B6D75] hover:text-[#16171A] cursor-pointer" title="Copy">
              <Copy size={15} />
            </button>
          </div>
          <span className={`text-xs ${valid ? 'text-[#6B6D75]' : 'text-[#D6493C]'}`}>
            At least 12 characters. Copy it before saving: it is not shown again.
          </span>
        </label>
        <div className="rounded-lg bg-[#FFF8EB] border border-[#F5E1B8] px-3 py-2 text-xs text-[#7A5B14]">
          The customer is signed out on every device and gets an email saying the password changed
          (the email does not contain the password). Give them the new password yourself.
        </div>
      </div>
    </ReusableModal>
  );
}
