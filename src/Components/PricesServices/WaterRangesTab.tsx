import { useState } from 'react';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { IUpdateCatalogItemPayload, IWaterRangeEntry } from '@/types';
import {
  useGetWaterRangesQuery,
  useUpdateCatalogItemMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const CARD_STYLE: Record<string, string> = {
  ph: 'bg-[#FEF9EE] border-[#FDE68A]',
  default: 'bg-[#F0FDF4] border-[#BBF7D0]',
};

const VALUE_COLOR: Record<string, string> = {
  ph: 'text-[#D97706]',
  default: 'text-[#027A48]',
};

function PreviewCard({
  label,
  range,
  variant,
}: {
  label: string;
  range: IWaterRangeEntry;
  variant: 'ph' | 'default';
}) {
  // Midpoint of the configured "good" band: an illustration of the current thresholds, not a live sensor reading.
  const sample = (range.goodFrom + range.goodTo) / 2;
  return (
    <div
      className={`rounded-2xl p-4 flex flex-col justify-between h-28 border ${CARD_STYLE[variant]}`}
    >
      <span className="text-[11px] font-semibold text-[#6B6D75] uppercase tracking-wider">
        {label}
      </span>
      <div>
        <div className={`text-2xl font-bold ${VALUE_COLOR[variant]}`}>
          {sample.toFixed(variant === 'ph' ? 1 : 0)}
          {range.unit ? ` ${range.unit}` : ''}
        </div>
        <div className={`text-xs font-medium mt-0.5 ${VALUE_COLOR[variant]}`}>Good</div>
      </div>
    </div>
  );
}

type RangeField = 'min' | 'goodFrom' | 'goodTo' | 'max';
const RANGE_FIELDS: RangeField[] = ['min', 'goodFrom', 'goodTo', 'max'];
// The catalog item stores the same values under minValue / maxValue.
const API_FIELD: Record<RangeField, 'minValue' | 'goodFrom' | 'goodTo' | 'maxValue'> = {
  min: 'minValue',
  goodFrom: 'goodFrom',
  goodTo: 'goodTo',
  max: 'maxValue',
};

function RangesTable({
  entries,
  onSave,
  saving,
}: {
  entries: { key: string; label: string; range: IWaterRangeEntry }[];
  onSave: (
    catalogItemId: string,
    changes: IUpdateCatalogItemPayload,
  ) => Promise<boolean>;
  saving: boolean;
}) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<RangeField, string>>({
    min: '',
    goodFrom: '',
    goodTo: '',
    max: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const startEdit = (key: string, range: IWaterRangeEntry) => {
    setEditingKey(key);
    setFormError(null);
    setDraft({
      min: String(range.min),
      goodFrom: String(range.goodFrom),
      goodTo: String(range.goodTo),
      max: String(range.max),
    });
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setFormError(null);
  };

  const save = async (range: IWaterRangeEntry) => {
    if (!range.catalogItemId) return;
    const values = {} as Record<RangeField, number>;
    for (const f of RANGE_FIELDS) {
      const text = draft[f].trim();
      const n = Number(text);
      if (text === '' || !Number.isFinite(n)) {
        setFormError('Every value must be a number.');
        return;
      }
      values[f] = n;
    }
    if (!(values.min <= values.goodFrom && values.goodFrom <= values.goodTo && values.goodTo <= values.max)) {
      setFormError('Values must go in order: lowest ≤ good from ≤ good to ≤ highest.');
      return;
    }
    const changes: IUpdateCatalogItemPayload = {};
    for (const f of RANGE_FIELDS) {
      if (values[f] !== range[f]) changes[API_FIELD[f]] = values[f];
    }
    if (Object.keys(changes).length === 0) {
      cancelEdit();
      return;
    }
    const ok = await onSave(range.catalogItemId, changes);
    if (ok) cancelEdit();
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm min-w-[680px]">
        <thead>
          <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
            <th className="py-3 px-4 font-medium w-1/5">READING</th>
            <th className="py-3 px-4 font-medium w-24">UNIT</th>
            <th className="py-3 px-4 font-medium text-center">LOWEST</th>
            <th className="py-3 px-4 font-medium text-center">GOOD FROM</th>
            <th className="py-3 px-4 font-medium text-center">GOOD TO</th>
            <th className="py-3 px-4 font-medium text-center">HIGHEST</th>
            <th className="py-3 px-4 font-medium text-right" aria-label="Actions" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8E8E4]">
          {entries.map(({ key, label, range }) => {
            const isEditing = editingKey === key;
            return (
              <tr key={key} className="hover:bg-[#F9FAFB]/50 transition-colors align-top">
                <td className="py-4 px-4 font-semibold text-[#101828]">{label}</td>
                <td className="py-4 px-4 text-[#4B5563]">{range.unit || '—'}</td>
                {RANGE_FIELDS.map((f) => (
                  <td key={f} className="py-4 px-4 text-center text-[#101828]">
                    {isEditing ? (
                      <input
                        type="number"
                        step="any"
                        value={draft[f]}
                        onChange={(e) => setDraft((d) => ({ ...d, [f]: e.target.value }))}
                        disabled={saving}
                        aria-label={`${label} ${f}`}
                        className="w-20 h-9 rounded-lg border border-[#D0D5DD] px-2 text-center text-sm focus:outline-none focus:border-[#1668D6]"
                      />
                    ) : (
                      range[f]
                    )}
                  </td>
                ))}
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  {isEditing ? (
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => save(range)}
                          disabled={saving}
                          className="text-sm font-medium px-3 h-9 rounded-lg bg-[#1668D6] text-white cursor-pointer disabled:opacity-60"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          disabled={saving}
                          className="text-sm font-medium px-3 h-9 rounded-lg bg-[#F4F4F2] text-[#3A3B40] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                      {formError && <span className="text-xs text-[#D6493C] max-w-[220px] text-right">{formError}</span>}
                    </div>
                  ) : range.catalogItemId ? (
                    <button
                      type="button"
                      onClick={() => startEdit(key, range)}
                      disabled={editingKey !== null}
                      className="text-sm font-medium text-[#1668D6] hover:underline cursor-pointer disabled:opacity-40 disabled:no-underline"
                    >
                      Edit
                    </button>
                  ) : (
                    <span className="text-xs text-[#9A9CA3]" title="This range has no catalog item yet, so it cannot be edited. Run the backend setup to create it.">
                      Not editable
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function WaterRangesTab() {
  const { data, isLoading, isError, error, refetch } = useGetWaterRangesQuery();
  const [updateCatalogItem] = useUpdateCatalogItemMutation();
  const [saving, setSaving] = useState(false);

  // Each range is a WATER_RANGE catalog item; the backend checks lowest <= good from <= good to <= highest
  // and the pricesAndServices tag refetches the ranges after a save.
  const saveRange = async (catalogItemId: string, changes: IUpdateCatalogItemPayload) => {
    const res = await tryCatchWrapper(
      updateCatalogItem,
      { params: { id: catalogItemId }, body: changes },
      { toastLoadingMessage: 'Saving range...', toastSuccessMessage: 'Water range saved', setLoading: setSaving },
    );
    return !!res?.success;
  };

  if (isLoading) {
    return (
      <div className="h-64">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !data?.data) {
    const message =
      (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message ??
      "We couldn't load the water ranges.";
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

  const { ph, chlorine, alkalinity, temperature } = data.data;
  const entries = [
    { key: 'ph', label: 'pH', range: ph },
    { key: 'chlorine', label: 'Chlorine', range: chlorine },
    { key: 'alkalinity', label: 'Alkalinity', range: alkalinity },
    { key: 'temperature', label: 'Temperature', range: temperature },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <p className="text-sm text-[#6B6D75] mb-6">
          These ranges decide whether a reading shows as good, warning, or bad — in the back office, the technician app, and the customer app. The values are the starting defaults until the client confirms them; edit a row to change it.
        </p>
        <RangesTable entries={entries} onSave={saveRange} saving={saving} />
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <h3 className="font-semibold text-base text-[#101828]">Live preview</h3>
        <p className="text-xs text-[#6B6D75] mt-1 mb-5">
          A reading at the middle of the "good" band, using your current ranges.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <PreviewCard label="PH" range={ph} variant="ph" />
          <PreviewCard label="CHLORINE" range={chlorine} variant="default" />
          <PreviewCard label="ALKALINITY" range={alkalinity} variant="default" />
          <PreviewCard label="TEMPERATURE" range={temperature} variant="default" />
        </div>
      </div>
    </div>
  );
}
