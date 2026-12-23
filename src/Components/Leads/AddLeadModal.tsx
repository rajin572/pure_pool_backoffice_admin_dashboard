import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useCreateLeadMutation } from '@/redux/features/leads/leadsApi';
import type { ICreateLeadBody } from '@/types';

const FIELDS: { key: keyof ICreateLeadBody; label: string; placeholder?: string; type?: string }[] = [
  { key: 'name', label: 'Name', placeholder: 'Full name' },
  { key: 'email', label: 'Email', placeholder: 'name@example.com', type: 'email' },
  { key: 'phone', label: 'Phone', placeholder: '600 000 000', type: 'tel' },
  { key: 'poolLocation', label: 'Pool location', placeholder: 'Town or address' },
  { key: 'poolSize', label: 'Pool size', placeholder: 'e.g. 8 x 4 m' },
  { key: 'selectedPlanCode', label: 'Plan of interest', placeholder: 'e.g. Balance' },
];

const input =
  'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';

/** Leads page "Add lead": a lead entered by hand (`POST /leads`). Name and an email or phone. */
export default function AddLeadModal({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Partial<Record<keyof ICreateLeadBody, string>>>({});
  const [createLead, { isLoading }] = useCreateLeadMutation();
  const set = (key: keyof ICreateLeadBody, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const name = values.name?.trim() ?? '';
  const email = values.email?.trim() ?? '';
  const phone = values.phone?.trim() ?? '';
  const ready = !!name && (!!email || !!phone);

  const handleSave = async () => {
    const body: ICreateLeadBody = { name };
    for (const [key, value] of Object.entries(values)) {
      const v = value?.trim();
      if (v && key !== 'name') (body as unknown as Record<string, string>)[key] = v;
    }
    const res = await tryCatchWrapper(createLead, { body }, {
      toastLoadingMessage: 'Saving lead...',
      toastSuccessMessage: 'Lead added',
    });
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Add lead"
      description="A person interested in Pure Pool. Name, and an email or a phone."
      maxWidth="sm:max-w-[600px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!ready || isLoading}>
            Add lead
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <label key={f.key} className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#6B6D75]">{f.label}</span>
              <input
                type={f.type || 'text'}
                value={values[f.key] ?? ''}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder={f.placeholder}
                autoComplete="off"
                className={input}
              />
            </label>
          ))}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">Internal notes</span>
          <textarea
            value={values.notes ?? ''}
            onChange={(e) => set('notes', e.target.value)}
            rows={3}
            maxLength={8000}
            placeholder="Where the lead came from, what was said…"
            className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm text-[#1A1A1E] resize-y"
          />
        </label>
        {name && !email && !phone && <span className="text-xs text-[#D6493C]">Add an email or a phone.</span>}
      </div>
    </ReusableModal>
  );
}
