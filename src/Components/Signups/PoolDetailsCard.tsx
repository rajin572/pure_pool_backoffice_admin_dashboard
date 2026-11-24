import { ISignupPool } from '@/types';
import { AlertTriangle } from 'lucide-react';

interface PoolDetailsCardProps {
  pool: ISignupPool;
}

function MissingBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">
      <AlertTriangle size={11} strokeWidth={2.5} />
      Missing
    </span>
  );
}

const sizeOf = (pool: ISignupPool) =>
  pool.volumeM3
    ? `${pool.volumeM3} m³`
    : pool.length && pool.width
      ? `${pool.length} × ${pool.width}${pool.depth ? ` × ${pool.depth}` : ''} m`
      : '';

/**
 * Read-only: `PATCH /pools/:id` (correcting these fields) belongs to phase 06,
 * which isn't wired yet (see project-docs/05-delivery/tasks/04-customers.md Notes).
 */
export default function PoolDetailsCard({ pool }: PoolDetailsCardProps) {
  const missing = new Set(pool.missingFields);
  const address = pool.propertyId?.address;
  const size = sizeOf(pool);

  const rows: Array<{ label: string; value?: string; missingKey: string }> = [
    { label: 'Address', value: address, missingKey: 'Address' },
    { label: 'Type', value: pool.poolType, missingKey: 'Type' },
    { label: 'Size', value: size, missingKey: 'Size' },
    { label: 'Water type', value: pool.waterType, missingKey: 'Water type' },
    { label: 'Surface', value: pool.surfaceType, missingKey: 'Surface' },
    { label: 'Shape', value: pool.shape, missingKey: 'Shape' },
    { label: 'Access', value: pool.accessInstructions, missingKey: '' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
      <div className="px-6 py-4 border-b border-[#E8E8E4] flex items-center gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3]">POOL DETAILS</h3>
        {pool.missingFields.length > 0 && (
          <span className="bg-[#FEF6E7] text-[#C77A0A] font-medium text-xs px-2 py-0.5 rounded-full">
            {pool.missingFields.length} fields missing
          </span>
        )}
      </div>

      <div className="p-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
          WHAT THE CUSTOMER WROTE
        </div>

        <div className="divide-y divide-[#E8E8E4]/70">
          {rows.map((row) => (
            <div key={row.label} className="py-3 flex items-center justify-between text-sm">
              <span className="text-[#6B6D75] w-28 shrink-0">{row.label}</span>
              <div className="flex-1 flex justify-end">
                {row.value ? (
                  <span className="text-[#16171A] font-medium text-right">{row.value}</span>
                ) : row.missingKey && missing.has(row.missingKey) ? (
                  <MissingBadge />
                ) : (
                  <span className="text-[#9A9CA3]">—</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#8C8E96] italic mt-4">
          Correcting these fields will be wired with phase 06 (Pools).
        </p>
      </div>
    </div>
  );
}
