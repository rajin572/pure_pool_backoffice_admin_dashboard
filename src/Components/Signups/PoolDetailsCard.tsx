import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { IPoolDetails, IPoolShape } from '@/types';
import { countMissingFields } from './data';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { FormInput, FormSelect, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { SelectItem } from '@/Components/ui/select';

interface PoolDetailsCardProps {
  pool: IPoolDetails;
  onUpdatePool: (updatedPool: Partial<IPoolDetails>) => void;
}

interface PoolDetailsFormValues {
  size: string;
  dimensions: string;
  waterType: string;
  surface: string;
  shape: string;
  access: string;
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

  const form = useForm<PoolDetailsFormValues>({
    defaultValues: {
      size: pool.size || '',
      dimensions: pool.dimensions || '',
      waterType: pool.waterType || 'Saltwater',
      surface: pool.surface || '',
      shape: pool.shape || '',
      access: pool.access || '',
    },
  });

  const { control, reset } = form;

  useEffect(() => {
    reset({
      size: pool.size || '',
      dimensions: pool.dimensions || '',
      waterType: pool.waterType || 'Saltwater',
      surface: pool.surface || '',
      shape: pool.shape || '',
      access: pool.access || '',
    });
  }, [pool, reset]);

  const missingCount = countMissingFields(pool);

  const handleDone = (values: PoolDetailsFormValues) => {
    onUpdatePool({
      size: values.size.trim(),
      dimensions: values.dimensions.trim(),
      waterType: values.waterType.trim(),
      surface: values.surface.trim(),
      shape: values.shape.trim(),
      access: values.access.trim(),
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
            type="submit"
            form="pool-details-form"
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

        {isEditing ? (
          <ReuseableForm form={form} onSubmit={handleDone} id="pool-details-form">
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
                  <div className="w-full max-w-md">
                    <FormInput
                      control={control}
                      name="size"
                      placeholder="e.g. 25m²"
                      inputClassName="h-9 text-sm rounded-lg border-[#E8E8E4] bg-white text-[#16171A] focus-visible:border-[#1668D6] focus-visible:ring-0 shadow-none py-1!"
                    />
                  </div>
                </div>
              </div>

              {/* Dimensions */}
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#6B6D75] w-28 shrink-0">Dimensions</span>
                <div className="flex-1 flex justify-end">
                  <div className="w-full max-w-md">
                    <FormInput
                      control={control}
                      name="dimensions"
                      placeholder="e.g. 8 × 4 × 1.5 m"
                      inputClassName="h-9 text-sm rounded-lg border-[#E8E8E4] bg-white text-[#16171A] focus-visible:border-[#1668D6] focus-visible:ring-0 shadow-none py-1!"
                    />
                  </div>
                </div>
              </div>

              {/* Water Type */}
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#6B6D75] w-28 shrink-0">Water type</span>
                <div className="flex-1 flex justify-end">
                  <div className="w-full max-w-md">
                    <FormSelect
                      control={control}
                      name="waterType"
                      placeholder="Select water type"
                      triggerClassName="h-9 text-sm rounded-lg border-[#E8E8E4] bg-white text-[#16171A] focus-visible:border-[#1668D6] focus-visible:ring-0 shadow-none py-1!"
                    >
                      <SelectItem value="Saltwater">Saltwater</SelectItem>
                      <SelectItem value="Chlorine">Chlorine</SelectItem>
                      <SelectItem value="Mineral">Mineral</SelectItem>
                      <SelectItem value="Bromine">Bromine</SelectItem>
                    </FormSelect>
                  </div>
                </div>
              </div>

              {/* Surface */}
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#6B6D75] w-28 shrink-0">Surface</span>
                <div className="flex-1 flex justify-end">
                  <div className="w-full max-w-md">
                    <FormSelect
                      control={control}
                      name="surface"
                      placeholder="— select —"
                      triggerClassName="h-9 text-sm rounded-lg border-[#E8E8E4] bg-white text-[#16171A] focus-visible:border-[#1668D6] focus-visible:ring-0 shadow-none py-1!"
                    >
                      <SelectItem value="Tiles">Tiles</SelectItem>
                      <SelectItem value="Liner">Liner</SelectItem>
                      <SelectItem value="Fiberglass">Fiberglass</SelectItem>
                      <SelectItem value="Painted concrete">Painted concrete</SelectItem>
                    </FormSelect>
                  </div>
                </div>
              </div>

              {/* Shape */}
              <div className="py-3 flex items-start justify-between text-sm">
                <span className="text-[#6B6D75] w-28 shrink-0 pt-2">Shape</span>
                <div className="flex-1 flex justify-end">
                  <Controller
                    control={control}
                    name="shape"
                    render={({ field }) => (
                      <div className="grid grid-cols-3 gap-2.5 w-full max-w-md">
                        {SHAPES.map((s) => {
                          const isSelected = field.value === s.key;
                          return (
                            <button
                              key={s.key}
                              type="button"
                              onClick={() => field.onChange(s.key)}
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
                    )}
                  />
                </div>
              </div>

              {/* Access */}
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#6B6D75] w-28 shrink-0">Access</span>
                <div className="flex-1 flex justify-end">
                  <div className="w-full max-w-md">
                    <FormInput
                      control={control}
                      name="access"
                      placeholder="Gate code, dog warning, etc."
                      inputClassName="h-9 text-sm rounded-lg border-[#E8E8E4] bg-white text-[#16171A] focus-visible:border-[#1668D6] focus-visible:ring-0 shadow-none py-1!"
                    />
                  </div>
                </div>
              </div>
            </div>
          </ReuseableForm>
        ) : (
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
                {pool.size && pool.size.trim() ? (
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
                {pool.dimensions && pool.dimensions.trim() ? (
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
                <span className="text-[#16171A] font-medium">{pool.waterType || 'Saltwater'}</span>
              </div>
            </div>

            {/* Surface */}
            <div className="py-3 flex items-center justify-between text-sm">
              <span className="text-[#6B6D75] w-28 shrink-0">Surface</span>
              <div className="flex-1 flex justify-end">
                {pool.surface && pool.surface.trim() && pool.surface !== '— select —' ? (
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
                {pool.shape && pool.shape.trim() ? (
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
                {pool.access && pool.access.trim() ? (
                  <span className="text-[#16171A] font-medium">{pool.access}</span>
                ) : (
                  <MissingBadge />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
