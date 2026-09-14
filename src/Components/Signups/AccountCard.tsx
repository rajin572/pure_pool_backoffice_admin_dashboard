import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ISignup } from '@/types';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { FormTextarea, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';

// TODO: wire to useApproveSignupMutation and useTurndownSignupMutation once endpoints exist.
// import { useApproveSignupMutation, useTurndownSignupMutation } from '@/redux/features/signups/signupsApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface AccountCardProps {
  signup: ISignup;
  onApprove: () => void;
  onTurnDown: (reason: string) => void;
}

interface TurnDownFormValues {
  turnDownReason: string;
}

export default function AccountCard({
  signup,
  onApprove,
  onTurnDown,
}: AccountCardProps) {
  // TODO: wire to useApproveSignupMutation & useTurndownSignupMutation once endpoints exist.
  // const [approveMutation] = useApproveSignupMutation();
  // const [turndownMutation] = useTurndownSignupMutation();

  const [isTurnDownOpen, setIsTurnDownOpen] = useState(false);

  const form = useForm<TurnDownFormValues>({
    defaultValues: {
      turnDownReason: '',
    },
  });

  const { control, reset, watch } = form;
  const turnDownReason = watch('turnDownReason');

  const handleConfirmTurnDown = (values: TurnDownFormValues) => {
    if (!values.turnDownReason.trim()) return;
    onTurnDown(values.turnDownReason.trim());
    setIsTurnDownOpen(false);
    reset({ turnDownReason: '' });
    toast.success('Account turned down');
  };

  const handleApprove = () => {
    onApprove();
    toast.success('Account approved successfully');
  };


  const isOldWaiting = signup.waitingDays.includes('3') ||
    signup.waitingDays.includes('4') ||
    signup.waitingDays.includes('5') ||
    signup.waitingDays.includes('6') ||
    signup.waitingDays.includes('14');

  const isMediumWaiting = signup.waitingDays.includes('1') || signup.waitingDays.includes('2');

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E8E8E4]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3]">
          ACCOUNT
        </h3>
      </div>

      {/* Body Content */}
      <div className="p-6">
        {signup.status === 'Approved' ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-[#E8F8F0] flex items-center justify-center text-[#0F9F6E] mb-3.5">
              <Check size={24} strokeWidth={2.6} />
            </div>
            <h4 className="text-base font-semibold text-[#0F9F6E]">Account approved</h4>
            <p className="text-sm text-[#9A9CA3] mt-1">
              {signup.name} has been notified and can now log in.
            </p>
          </div>
        ) : signup.status === 'Turned down' ? (
          <div className="py-10 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-[#FDEDED] flex items-center justify-center text-[#D6493C] mb-3.5">
              <X size={24} strokeWidth={2.6} />
            </div>
            <h4 className="text-base font-semibold text-[#D6493C]">Account turned down</h4>
            {signup.turnDownReason && (
              <p className="text-sm text-[#6B6D75] mt-2 italic bg-[#F4F4F2] p-3 rounded-xl max-w-sm">
                "{signup.turnDownReason}"
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Customer Details */}
            <div>
              <h4 className="text-lg font-semibold text-[#16171A]">{signup.name}</h4>
              <div className="text-sm text-[#6B6D75] mt-1">{signup.email}</div>
              <div className="text-sm text-[#6B6D75] mt-0.5">{signup.phone}</div>
            </div>

            {/* 3 Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-1">
              <div>
                <div className="text-xs text-[#9A9CA3] font-medium mb-1">Signed up</div>
                <div className="text-sm font-medium text-[#16171A]">
                  {signup.signedUpDate}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9A9CA3] font-medium mb-1">Waiting</div>
                <div
                  className={`text-sm font-medium ${isOldWaiting
                    ? 'text-[#D6493C]'
                    : isMediumWaiting
                      ? 'text-[#C77A0A]'
                      : 'text-[#6B6D75]'
                    }`}
                >
                  {signup.waitingDays}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9A9CA3] font-medium mb-1">Email</div>
                <div className="text-sm font-medium text-[#0F9F6E]">
                  {signup.emailConfirmed ? 'Confirmed' : 'Unconfirmed'}
                </div>
              </div>
            </div>

            {/* Actions */}
            {!isTurnDownOpen ? (
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="w-full py-2.5 px-4 bg-[#1668D6] hover:bg-[#1357b3] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  Approve account
                </button>
                <button
                  type="button"
                  onClick={() => setIsTurnDownOpen(true)}
                  className="w-full py-2.5 px-4 bg-white border border-[#E8E8E4] hover:bg-[#FDEDED]/40 hover:border-[#F2D6D6] text-[#D6493C] font-medium text-sm rounded-xl transition-colors cursor-pointer"
                >
                  Turn down
                </button>
              </div>
            ) : (
              <ReuseableForm form={form} onSubmit={handleConfirmTurnDown} className="space-y-3 pt-2">
                <FormTextarea
                  control={control}
                  name="turnDownReason"
                  rows={3}
                  placeholder="Why are you turning them down? This will be shown to them — please keep it polite."
                  inputClassName="w-full p-3.5 text-sm rounded-xl bg-white border border-[#D6493C] text-[#16171A] outline-none min-h-[96px] resize-y placeholder:text-[#9A9CA3] leading-relaxed shadow-none focus-visible:ring-0 focus-visible:border-[#D6493C]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsTurnDownOpen(false);
                      reset({ turnDownReason: '' });
                    }}
                    className="w-full py-2.5 px-4 bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#3A3B40] font-medium text-sm rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!turnDownReason?.trim()}
                    className={`w-full py-2.5 px-4 font-medium text-sm rounded-xl transition-colors ${turnDownReason?.trim()
                      ? 'bg-[#D6493C] hover:bg-[#c23d31] text-white cursor-pointer shadow-xs'
                      : 'bg-[#F4F4F2] text-[#9A9CA3] cursor-not-allowed'
                      }`}
                  >
                    Confirm turn down
                  </button>
                </div>
              </ReuseableForm>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

