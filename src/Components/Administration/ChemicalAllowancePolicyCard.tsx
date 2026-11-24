import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, Plus, Trash2 } from 'lucide-react';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput, FormSwitch } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IChemicalAllowancePolicy, CHEMICAL_UNITS } from '@/types';
import { useGetCatalogItemsQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import { useUpdateSettingMutation } from '@/redux/features/administration/administrationApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface AllowanceRow {
  name: string;
  quantity: string | number;
  unit: string;
}

interface FormValues {
  allowanceFormulaConfirmed: boolean;
  enabled: boolean;
  chargeExcessToCustomer: boolean;
  referenceVolumeM3: string | number;
  toleranceMultiplier: string | number;
}

interface Props {
  value: IChemicalAllowancePolicy;
  canEdit: boolean;
}

export default function ChemicalAllowancePolicyCard({ value, canEdit }: Props) {
  const { data: catalogRes } = useGetCatalogItemsQuery({ kind: 'CHEMICAL' });
  const chemicals = catalogRes?.data ?? [];
  const [updateSetting, { isLoading }] = useUpdateSettingMutation();

  const [rows, setRows] = useState<AllowanceRow[]>(
    Object.entries(value.allowances || {}).map(([name, a]) => ({ name, quantity: a.quantity, unit: a.unit })),
  );

  const form = useForm<FormValues>({
    defaultValues: {
      allowanceFormulaConfirmed: value.allowanceFormulaConfirmed ?? false,
      enabled: value.enabled ?? true,
      chargeExcessToCustomer: value.chargeExcessToCustomer ?? true,
      referenceVolumeM3: value.referenceVolumeM3 ?? '',
      toleranceMultiplier: value.toleranceMultiplier ?? '',
    },
  });

  useEffect(() => {
    form.reset({
      allowanceFormulaConfirmed: value.allowanceFormulaConfirmed ?? false,
      enabled: value.enabled ?? true,
      chargeExcessToCustomer: value.chargeExcessToCustomer ?? true,
      referenceVolumeM3: value.referenceVolumeM3 ?? '',
      toleranceMultiplier: value.toleranceMultiplier ?? '',
    });
    setRows(Object.entries(value.allowances || {}).map(([name, a]) => ({ name, quantity: a.quantity, unit: a.unit })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const addRow = () => setRows((prev) => [...prev, { name: '', quantity: '', unit: CHEMICAL_UNITS[0] }]);
  const removeRow = (i: number) => setRows((prev) => prev.filter((_, idx) => idx !== i));
  const updateRow = (i: number, patch: Partial<AllowanceRow>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const handleSave = async (formValues: FormValues) => {
    const allowances: IChemicalAllowancePolicy['allowances'] = {};
    for (const row of rows) {
      if (!row.name.trim()) continue;
      allowances[row.name.trim()] = { quantity: Number(row.quantity) || 0, unit: row.unit };
    }
    const merged: IChemicalAllowancePolicy = {
      ...value,
      allowanceFormulaConfirmed: formValues.allowanceFormulaConfirmed,
      enabled: formValues.enabled,
      chargeExcessToCustomer: formValues.chargeExcessToCustomer,
      referenceVolumeM3: Number(formValues.referenceVolumeM3),
      toleranceMultiplier: Number(formValues.toleranceMultiplier),
      allowances,
    };
    await tryCatchWrapper(
      updateSetting,
      { params: { key: 'chemicalAllowancePolicy' }, body: { value: merged } },
      { toastLoadingMessage: 'Saving chemical allowance policy...', toastSuccessMessage: 'Chemical allowance policy updated' },
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="font-semibold text-base text-[#101828]">Chemical allowance policy</h3>
        {!canEdit && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9A9CA3] bg-[#F4F4F2] rounded-full px-2 py-0.5 shrink-0">
            <Lock className="size-3" /> Admin only
          </span>
        )}
      </div>
      <p className="text-sm text-[#6B6D75] mb-4">
        The allowance formula is still a proposal, not confirmed by the client — allowance = catalog usual amount
        × max(1, pool volume ÷ reference volume) × tolerance multiplier.
      </p>

      <ReuseableForm form={form} onSubmit={handleSave} className="space-y-5">
        <fieldset disabled={!canEdit} className="contents">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-2.5">
              <FormSwitch control={form.control} name="enabled" />
              <label className="text-sm text-[#101828]">Enabled</label>
            </div>
            <div className="flex items-center gap-2.5">
              <FormSwitch control={form.control} name="chargeExcessToCustomer" />
              <label className="text-sm text-[#101828]">Charge excess to customer</label>
            </div>
            <div className="flex items-center gap-2.5">
              <FormSwitch control={form.control} name="allowanceFormulaConfirmed" />
              <label className="text-sm text-[#101828]">Formula confirmed by client</label>
            </div>
            <div />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#6B6D75]">Reference volume</label>
              <div className="flex items-center gap-2">
                <div className="w-28">
                  <FormInput control={form.control} name="referenceVolumeM3" type="number" className="h-10 text-sm bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]" />
                </div>
                <span className="text-sm text-[#6B6D75]">m³</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#6B6D75]">Tolerance multiplier</label>
              <div className="w-28">
                <FormInput control={form.control} name="toleranceMultiplier" type="number" className="h-10 text-sm bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]" />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8E8E4]">
            <div className="flex items-center justify-between mb-2.5 mt-3">
              <label className="text-xs font-medium text-[#6B6D75]">Per-visit chemical allowances</label>
              {canEdit && (
                <button type="button" onClick={addRow} className="inline-flex items-center gap-1 text-xs font-medium text-[#1668D6] hover:underline cursor-pointer">
                  <Plus className="size-3.5" /> Add chemical
                </button>
              )}
            </div>

            {rows.length === 0 ? (
              <p className="text-sm text-[#9A9CA3]">No allowances set — excess is charged for every gram used.</p>
            ) : (
              <div className="space-y-2">
                {rows.map((row, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <select
                      value={row.name}
                      disabled={!canEdit}
                      onChange={(e) => updateRow(i, { name: e.target.value })}
                      className="flex-1 h-10 text-sm bg-[#F2F4F7] border border-transparent rounded-lg px-3 focus:bg-white focus:border-[#1668D6] outline-none disabled:opacity-60"
                    >
                      <option value="">Select chemical...</option>
                      {chemicals.map((c) => (
                        <option key={c._id} value={c.name}>{c.name}</option>
                      ))}
                      {row.name && !chemicals.some((c) => c.name === row.name) && (
                        <option value={row.name}>{row.name}</option>
                      )}
                    </select>
                    <input
                      type="number"
                      value={row.quantity}
                      disabled={!canEdit}
                      onChange={(e) => updateRow(i, { quantity: e.target.value })}
                      placeholder="Qty"
                      className="w-24 h-10 text-sm bg-[#F2F4F7] border border-transparent rounded-lg px-3 focus:bg-white focus:border-[#1668D6] outline-none disabled:opacity-60"
                    />
                    <select
                      value={row.unit}
                      disabled={!canEdit}
                      onChange={(e) => updateRow(i, { unit: e.target.value })}
                      className="w-24 h-10 text-sm bg-[#F2F4F7] border border-transparent rounded-lg px-3 focus:bg-white focus:border-[#1668D6] outline-none disabled:opacity-60"
                    >
                      {CHEMICAL_UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                    {canEdit && (
                      <button type="button" onClick={() => removeRow(i)} className="text-[#9A9CA3] hover:text-[#D6493C] cursor-pointer p-1.5">
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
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
