import { useState, useEffect } from 'react';
import { IPoolDetails, IPoolShape } from '@/types';
import { countMissingFields } from './data';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface PoolDetailsCardProps {
  pool: IPoolDetails;
  onUpdatePool: (updatedPool: Partial<IPoolDetails>) => void;
}

const SHAPES: { key: IPoolShape; label: string }[] = [
  { key: 'Rectangular', label: 'Rectangular' },
  { key: 'Square', label: 'Square' },
  { key: 'Oval', label: 'Oval' },
  { key: 'L-shaped', label: 'L-shaped' },
  { key: 'Kidney', label: 'Kidney' },
  { key: 'Freeform', label: 'Freeform' },
];

function ShapeIcon({ shape }: { shape: string }) {
  switch (shape) {
    case 'Rectangular':
      return <span className="inline-block w-4 h-2.5 bg-[#1668D6] rounded-[2px]" />;
    case 'Square':
      return <span className="inline-block w-3 h-3 bg-[#1668D6] rounded-[2px]" />;
    case 'Oval':
      return <span className="inline-block w-4 h-2.5 bg-[#1668D6] rounded-full" />;
    case 'L-shaped':
      return (
        <span className="inline-flex flex-col items-start w-3 h-3">
          <span className="w-1.5 h-2 bg-[#1668D6] rounded-[1px]" />
          <span className="w-3 h-1 bg-[#1668D6] rounded-[1px]" />
        </span>
      );
    case 'Kidney':
      return <span className="inline-block w-3.5 h-2.5 bg-[#1668D6] rounded-tl-full rounded-br-full rounded-tr-sm" />;
    case 'Freeform':
      return <span className="inline-block w-3 h-3 bg-[#1668D6] rounded-full" />;
    default:
      return <span className="inline-block w-3 h-3 bg-[#1668D6] rounded-[2px]" />;
  }
}

function MissingBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">
      <AlertTriangle size={11} strokeWidth={2.5} />
      Missing
    </span>
  );
}

export default function PoolDetailsCard({
  pool,
  onUpdatePool,
}: PoolDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const [size, setSize] = useState(pool.size || '');
  const [dimensions, setDimensions] = useState(pool.dimensions || '');
  const [waterType, setWaterType] = useState(pool.waterType || 'Saltwater');
  const [surface, setSurface] = useState(pool.surface || '');
  const [shape, setShape] = useState(pool.shape || '');
  const [access, setAccess] = useState(pool.access || '');

  useEffect(() => {
    setSize(pool.size || '');
    setDimensions(pool.dimensions || '');
    setWaterType(pool.waterType || 'Saltwater');
    setSurface(pool.surface || '');
    setShape(pool.shape || '');
    setAccess(pool.access || '');
  }, [pool]);

  const missingCount = countMissingFields(pool);

  const handleDone = () => {
    onUpdatePool({
      size: size.trim(),
      dimensions: dimensions.trim(),
      waterType: waterType.trim(),
      surface: surface.trim(),
      shape: shape.trim(),
      access: access.trim(),
    });
    setIsEditing(false);
    toast.success('Pool details updated');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E8E8E4] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3]">
            POOL DETAILS
          </h3>
          {missingCount > 0 && (
            <span className="bg-[#FEF6E7] text-[#C77A0A] font-medium text-xs px-2 py-0.5 rounded-full">
              {missingCount} fields missing
            </span>
          )}
        </div>

        {isEditing ? (
          <button
            type="button"
            onClick={handleDone}
            className="px-3.5 py-1 text-sm font-medium rounded-lg border border-[#1668D6] bg-white text-[#1668D6] hover:bg-[#EEF4FD]/40 transition-colors cursor-pointer"
          >
            Done
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="px-3.5 py-1 text-sm font-medium rounded-lg border border-[#E8E8E4] hover:bg-[#F4F4F2] text-[#16171A] transition-colors cursor-pointer"
          >
            Edit
          </button>
        )}
      </div>

      {/* Body Content */}
      <div className="p-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
          {isEditing ? 'CORRECT OR FILL IN' : 'WHAT THE CUSTOMER WROTE'}
        </div>

        <div className="divide-y divide-[#E8E8E4]/70">
          {/* Address */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Address</span>
            <span className="text-[#16171A] font-medium text-right flex-1 truncate">
              {pool.address}
            </span>
          </div>

          {/* Type */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Type</span>
            <span className="text-[#16171A] font-medium text-right flex-1">
              {pool.type}
            </span>
          </div>

          {/* Size */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Size</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. 25m²"
                  className="w-full max-w-md px-3 h-9 text-sm rounded-lg border border-[#E8E8E4] bg-white outline-none focus:border-[#1668D6] text-[#16171A] transition-colors"
                />
              ) : pool.size && pool.size.trim() ? (
                <span className="text-[#16171A] font-medium">{pool.size}</span>
              ) : (
                <MissingBadge />
              )}
            </div>
          </div>

          {/* Dimensions */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Dimensions</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g. 8 × 4 × 1.5 m"
                  className="w-full max-w-md px-3 h-9 text-sm rounded-lg border border-[#E8E8E4] bg-white outline-none focus:border-[#1668D6] text-[#16171A] transition-colors"
                />
              ) : pool.dimensions && pool.dimensions.trim() ? (
                <span className="text-[#16171A] font-medium">{pool.dimensions}</span>
              ) : (
                <MissingBadge />
              )}
            </div>
          </div>

          {/* Water Type */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Water type</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <select
                  value={waterType}
                  onChange={(e) => setWaterType(e.target.value)}
                  className="w-full max-w-md px-3 h-9 text-sm rounded-lg border border-[#E8E8E4] bg-white outline-none focus:border-[#1668D6] text-[#16171A] cursor-pointer"
                >
                  <option value="Saltwater">Saltwater</option>
                  <option value="Chlorine">Chlorine</option>
                  <option value="Mineral">Mineral</option>
                  <option value="Bromine">Bromine</option>
                </select>
              ) : (
                <span className="text-[#16171A] font-medium">{pool.waterType || 'Saltwater'}</span>
              )}
            </div>
          </div>

          {/* Surface */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Surface</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <select
                  value={surface}
                  onChange={(e) => setSurface(e.target.value)}
                  className="w-full max-w-md px-3 h-9 text-sm rounded-lg border border-[#E8E8E4] bg-white outline-none focus:border-[#1668D6] text-[#16171A] cursor-pointer"
                >
                  <option value="">— select —</option>
                  <option value="Tiles">Tiles</option>
                  <option value="Liner">Liner</option>
                  <option value="Fiberglass">Fiberglass</option>
                  <option value="Painted concrete">Painted concrete</option>
                </select>
              ) : pool.surface && pool.surface.trim() && pool.surface !== '— select —' ? (
                <span className="text-[#16171A] font-medium">{pool.surface}</span>
              ) : (
                <MissingBadge />
              )}
            </div>
          </div>

          {/* Shape */}
          <div className="py-3 flex items-start justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0 pt-2">Shape</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-md">
                  {SHAPES.map((s) => {
                    const isSelected = shape === s.key;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setShape(s.key)}
                        className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${isSelected
                            ? 'border-[#1668D6] bg-[#EEF4FD]/40 text-[#1668D6]'
                            : 'border-[#E8E8E4] bg-white text-[#3A3B40] hover:bg-[#F4F4F2]'
                          }`}
                      >
                        <ShapeIcon shape={s.key} />
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : pool.shape && pool.shape.trim() ? (
                <span className="inline-flex items-center gap-2 text-[#16171A] font-medium">
                  <ShapeIcon shape={pool.shape} />
                  {pool.shape}
                </span>
              ) : (
                <MissingBadge />
              )}
            </div>
          </div>

          {/* Access */}
          <div className="py-3 flex items-center justify-between text-sm">
            <span className="text-[#6B6D75] w-28 shrink-0">Access</span>
            <div className="flex-1 flex justify-end">
              {isEditing ? (
                <input
                  type="text"
                  value={access}
                  onChange={(e) => setAccess(e.target.value)}
                  placeholder="Gate code, dog warning, etc."
                  className="w-full max-w-md px-3 h-9 text-sm rounded-lg border border-[#E8E8E4] bg-white outline-none focus:border-[#1668D6] text-[#16171A] transition-colors"
                />
              ) : pool.access && pool.access.trim() ? (
                <span className="text-[#16171A] font-medium">{pool.access}</span>
              ) : (
                <MissingBadge />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
