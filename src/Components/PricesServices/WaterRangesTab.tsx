import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { IWaterRangeEntry } from '@/types';
import { useGetWaterRangesQuery } from '@/redux/features/pricesServices/pricesServicesApi';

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

function RangesTable({
  entries,
}: {
  entries: { key: string; label: string; range: IWaterRangeEntry }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm min-w-[580px]">
        <thead>
          <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
            <th className="py-3 px-4 font-medium w-1/4">READING</th>
            <th className="py-3 px-4 font-medium w-1/6">UNIT</th>
            <th className="py-3 px-4 font-medium text-center">LOWEST</th>
            <th className="py-3 px-4 font-medium text-center">GOOD FROM</th>
            <th className="py-3 px-4 font-medium text-center">GOOD TO</th>
            <th className="py-3 px-4 font-medium text-center">HIGHEST</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8E8E4]">
          {entries.map(({ key, label, range }) => (
            <tr key={key} className="hover:bg-[#F9FAFB]/50 transition-colors">
              <td className="py-4 px-4 font-semibold text-[#101828]">{label}</td>
              <td className="py-4 px-4 text-[#4B5563]">{range.unit || '—'}</td>
              <td className="py-4 px-4 text-center text-[#101828]">{range.min}</td>
              <td className="py-4 px-4 text-center text-[#101828]">{range.goodFrom}</td>
              <td className="py-4 px-4 text-center text-[#101828]">{range.goodTo}</td>
              <td className="py-4 px-4 text-center text-[#101828]">{range.max}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function WaterRangesTab() {
  const { data, isLoading, isError, error, refetch } = useGetWaterRangesQuery();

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
          These ranges decide whether a reading shows as good, warning, or bad — in the back office, the technician app, and the customer app. Read-only here until the backend confirms how to edit all four (see project-docs qa.md Q-36).
        </p>
        <RangesTable entries={entries} />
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
