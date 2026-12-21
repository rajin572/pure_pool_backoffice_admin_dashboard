import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Lock } from 'lucide-react';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput, FormSwitch, FormMultiSelect } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { TPolicyKey } from '@/types';
import { useUpdateSettingMutation } from '@/redux/features/administration/administrationApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export type TPolicyFieldType = 'boolean' | 'number' | 'int' | 'percent' | 'multiselect' | 'static' | 'text';

export interface PolicyFieldConfig {
  key: string;
  label: string;
  type: TPolicyFieldType;
  options?: { value: string; label: string }[];
  suffix?: string;
  staticValue?: string;
}

interface PolicyCardProps {
  policyKey: TPolicyKey;
  title: string;
  description?: string;
  fields: PolicyFieldConfig[];
  value: object;
  canEdit: boolean;
}

export default function PolicyCard({ policyKey, title, description, fields, value: rawValue, canEdit }: PolicyCardProps) {
  const value = rawValue as Record<string, unknown>;
  const [updateSetting, { isLoading }] = useUpdateSettingMutation();

  const defaultValues: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.type === 'static') continue;
    defaultValues[f.key] = f.type === 'multiselect' ? (value[f.key] as string[] | undefined) ?? [] : (value[f.key] as string | number | boolean | undefined) ?? '';
  }

  const form = useForm<Record<string, unknown>>({ defaultValues });

  useEffect(() => {
    form.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleSave = async (submitted: Record<string, unknown>) => {
    const merged: Record<string, unknown> = { ...value };
    for (const f of fields) {
      if (f.type === 'static') continue;
      const raw = submitted[f.key];
      merged[f.key] = f.type === 'number' || f.type === 'int' || f.type === 'percent' ? Number(raw) : raw;
    }
    await tryCatchWrapper(
      updateSetting,
      { params: { key: policyKey }, body: { value: merged } },
      { toastLoadingMessage: `Saving ${title.toLowerCase()}...`, toastSuccessMessage: `${title} updated` },
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="font-semibold text-base text-[#101828]">{title}</h3>
        {!canEdit && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9A9CA3] bg-[#F4F4F2] rounded-full px-2 py-0.5 shrink-0">
            <Lock className="size-3" /> Admin only
          </span>
        )}
      </div>
      {description && <p className="text-sm text-[#6B6D75] mb-4">{description}</p>}

      <ReuseableForm form={form} onSubmit={handleSave} className="space-y-4">
        <fieldset disabled={!canEdit} className="contents">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => {
            if (f.type === 'static') {
              return (
                <div key={f.key} className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-[#6B6D75]">{f.label}</label>
                  <div className="text-sm text-[#101828] py-2">{f.staticValue}</div>
                </div>
              );
            }
            if (f.type === 'boolean') {
              return (
                <div key={f.key} className="flex items-center gap-2.5">
                  <FormSwitch control={form.control} name={f.key} />
                  <label className="text-sm text-[#101828]">{f.label}</label>
                </div>
              );
            }
            if (f.type === 'multiselect') {
              return (
                <div key={f.key} className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[#6B6D75]">{f.label}</label>
                  <FormMultiSelect control={form.control} name={f.key} options={f.options || []} />
                </div>
              );
            }
            if (f.type === 'text') {
              return (
                <div key={f.key} className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[#6B6D75]">{f.label}</label>
                  <FormInput
                    control={form.control}
                    name={f.key}
                    className="h-10 text-sm bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]"
                  />
                </div>
              );
            }
            return (
              <div key={f.key} className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#6B6D75]">{f.label}</label>
                <div className="flex items-center gap-2">
                  <div className="w-28">
                    <FormInput
                      control={form.control}
                      name={f.key}
                      type="number"
                      className="h-10 text-sm bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]"
                    />
                  </div>
                  {f.suffix && <span className="text-sm text-[#6B6D75]">{f.suffix}</span>}
                </div>
              </div>
            );
          })}
        </div>
        </fieldset>

        {canEdit && (
          <div className="pt-1">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors disabled:opacity-60"
            >
              {isLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </ReuseableForm>
    </div>
  );
}
