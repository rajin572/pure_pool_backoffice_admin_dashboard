import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IWaterRangeItem } from '@/types';
import { INITIAL_WATER_RANGES } from './data';
// import {
//   useUpdateWaterRangesMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const waterRangesSchema = z.object({
  ranges: z.array(
    z.object({
      _id: z.string(),
      reading: z.string(),
      unit: z.string(),
      lowest: z.union([z.string(), z.number()]),
      goodFrom: z.union([z.string(), z.number()]),
      goodTo: z.union([z.string(), z.number()]),
      highest: z.union([z.string(), z.number()]),
    })
  ),
});

interface WaterRangeFormItem {
  _id: string;
  reading: string;
  unit: string;
  lowest: string | number;
  goodFrom: string | number;
  goodTo: string | number;
  highest: string | number;
}

interface WaterRangesFormValues {
  ranges: WaterRangeFormItem[];
}

interface WaterRangesTabProps {
  waterRanges?: IWaterRangeItem[];
}

export default function WaterRangesTab({
  waterRanges: initialRanges,
}: WaterRangesTabProps) {
  // TODO: wire to useUpdateWaterRangesMutation once the endpoint exists.
  // const [updateWaterRanges] = useUpdateWaterRangesMutation();

  const [ranges] = useState<IWaterRangeItem[]>(
    initialRanges || INITIAL_WATER_RANGES
  );

  const form = useForm<WaterRangesFormValues>({
    resolver: zodResolver(waterRangesSchema),
    defaultValues: {
      ranges,
    },
  });

  const handleSaveRanges = () => {
    // const res = await tryCatchWrapper(updateWaterRanges, values);
  };

  return (
    <div className="space-y-6">
      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <p className="text-sm text-[#6B6D75] mb-6">
          These ranges decide whether a reading shows as good, warning, or bad — in the back office, the technician app, and the customer app.
        </p>

        <ReuseableForm form={form} onSubmit={handleSaveRanges}>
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
                {ranges.map((item, index) => (
                  <tr
                    key={item._id}
                    className="hover:bg-[#F9FAFB]/50 transition-colors"
                  >
                    <td className="py-4 px-4 font-semibold text-[#101828]">
                      {item.reading}
                    </td>
                    <td className="py-4 px-4 text-[#4B5563]">{item.unit}</td>
                    <td className="py-4 px-4 text-center">
                      <div className="inline-block w-20">
                        <FormInput
                          control={form.control}
                          name={`ranges.${index}.lowest`}
                          type="number"
                          inputClassName="h-9 text-center bg-[#F2F4F7]! border-transparent! rounded-lg! text-sm! text-[#101828]! focus:bg-white! focus:border-[#1668D6]!"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="inline-block w-20">
                        <FormInput
                          control={form.control}
                          name={`ranges.${index}.goodFrom`}
                          type="number"
                          inputClassName="h-9 text-center bg-[#F2F4F7]! border-transparent! rounded-lg! text-sm! text-[#101828]! focus:bg-white! focus:border-[#1668D6]!"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="inline-block w-20">
                        <FormInput
                          control={form.control}
                          name={`ranges.${index}.goodTo`}
                          type="number"
                          inputClassName="h-9 text-center bg-[#F2F4F7]! border-transparent! rounded-lg! text-sm! text-[#101828]! focus:bg-white! focus:border-[#1668D6]!"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="inline-block w-20">
                        <FormInput
                          control={form.control}
                          name={`ranges.${index}.highest`}
                          type="number"
                          inputClassName="h-9 text-center bg-[#F2F4F7]! border-transparent! rounded-lg! text-sm! text-[#101828]! focus:bg-white! focus:border-[#1668D6]!"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ReuseableForm>
      </div>

      {/* Live Preview Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <h3 className="font-semibold text-base text-[#101828]">Live preview</h3>
        <p className="text-xs text-[#6B6D75] mt-1 mb-5">
          How a sample reading looks with your current settings.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* PH */}
          <div className="bg-[#FEF9EE] border border-[#FDE68A] rounded-2xl p-4 flex flex-col justify-between h-28">
            <span className="text-[11px] font-semibold text-[#6B6D75] uppercase tracking-wider">
              PH
            </span>
            <div>
              <div className="text-2xl font-bold text-[#D97706]">6.9</div>
              <div className="text-xs font-medium text-[#D97706] mt-0.5">
                Warning
              </div>
            </div>
          </div>

          {/* CHLORINE */}
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4 flex flex-col justify-between h-28">
            <span className="text-[11px] font-semibold text-[#6B6D75] uppercase tracking-wider">
              CHLORINE
            </span>
            <div>
              <div className="text-2xl font-bold text-[#027A48]">1.2 ppm</div>
              <div className="text-xs font-medium text-[#027A48] mt-0.5">
                Good
              </div>
            </div>
          </div>

          {/* ALKALINITY */}
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4 flex flex-col justify-between h-28">
            <span className="text-[11px] font-semibold text-[#6B6D75] uppercase tracking-wider">
              ALKALINITY
            </span>
            <div>
              <div className="text-2xl font-bold text-[#027A48]">95 ppm</div>
              <div className="text-xs font-medium text-[#027A48] mt-0.5">
                Good
              </div>
            </div>
          </div>

          {/* TEMPERATURE */}
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4 flex flex-col justify-between h-28">
            <span className="text-[11px] font-semibold text-[#6B6D75] uppercase tracking-wider">
              TEMPERATURE
            </span>
            <div>
              <div className="text-2xl font-bold text-[#027A48]">24 °C</div>
              <div className="text-xs font-medium text-[#027A48] mt-0.5">
                Good
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

