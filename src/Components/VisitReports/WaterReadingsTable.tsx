import React from 'react';
import { IWaterReading } from '@/types';
import { Check, AlertTriangle } from 'lucide-react';

interface WaterReadingsTableProps {
  readings?: IWaterReading[];
}

const Sparkline: React.FC<{
  data?: number[];
  status: 'high' | 'low' | 'good';
}> = ({ data, status }) => {
  if (!data || data.length < 2) return null;

  const isWarning = status === 'high' || status === 'low';
  const lineColor = isWarning ? '#FCA5A5' : '#BFDBFE'; // Soft red/amber vs soft blue
  const dotColor = isWarning ? '#DC2626' : '#2563EB'; // Vibrant dot

  const width = 110;
  const height = 20;
  const padding = 3;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;

  const points = data.map((val, idx) => {
    const x = padding + (idx / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((val - min) / range) * (height - padding * 2);
    return { x, y };
  });

  const pathD = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
  }, '');

  const lastPoint = points[points.length - 1];

  return (
    <svg width={width} height={height} className="overflow-visible inline-block">
      <path
        d={pathD}
        fill="none"
        stroke={lineColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x} cy={lastPoint.y} r="2.5" fill={dotColor} />
    </svg>
  );
};

export default function WaterReadingsTable({ readings = [] }: WaterReadingsTableProps) {
  if (!readings.length) return null;

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden p-6">
      <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-4">
        Water readings
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-left text-xs font-semibold uppercase tracking-wider text-[#9A9CA3]">
              <th className="pb-3 font-semibold">Reading</th>
              <th className="pb-3 font-semibold">Today</th>
              <th className="pb-3 font-semibold">Should be</th>
              <th className="pb-3 font-semibold">Last visit</th>
              <th className="pb-3 font-semibold">Change</th>
              <th className="pb-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E8E4]">
            {readings.map((reading) => {
              const isWarning = reading.status === 'high' || reading.status === 'low';

              return (
                <tr key={reading.label} className="align-top">
                  <td className="py-4 pr-4">
                    <div className="font-semibold text-[#16171A] mb-1.5">{reading.label}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#9A9CA3] whitespace-nowrap">Last 6 visits</span>
                      <Sparkline data={reading.history} status={reading.status} />
                    </div>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      className={`font-semibold ${isWarning ? 'text-[#C77A0A]' : 'text-[#16171A]'
                        }`}
                    >
                      {reading.value}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-[#6B6D75] whitespace-nowrap">
                    {reading.goodFrom}–{reading.goodTo}
                    {reading.unit ? ` ${reading.unit}` : ''}
                  </td>

                  <td className="py-4 px-4 text-[#6B6D75] whitespace-nowrap">
                    {reading.lastVisitValue}
                  </td>

                  <td className="py-4 px-4 text-[#6B6D75] whitespace-nowrap">{reading.change}</td>

                  <td className="py-4 pl-4 whitespace-nowrap">
                    {reading.status === 'good' ? (
                      <span className="inline-flex items-center justify-center size-5 rounded-sm bg-[#ECFAF4] text-[#0F9F6E]">
                        <Check className="size-3.5 stroke-[2.5]" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-[#FEF6E7] text-[#C77A0A]">
                        <AlertTriangle className="size-3 stroke-[2.5]" />
                        <span>{reading.status === 'high' ? 'High' : 'Low'}</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

