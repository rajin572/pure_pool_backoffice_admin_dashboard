
import { useNavigate } from 'react-router-dom';
import { IAttentionItem } from '@/types';

interface AttentionListProps {
  attentionItems: IAttentionItem[];
  onAssign: (jobTitle: string, jobAddress: string) => void;
}

function ageColor(ageText: string): string {
  const match = ageText.match(/(\d+)\s*(min|hour|day|week|month)/);
  if (!match) return '#9A9CA3';
  const n = parseInt(match[1], 10);
  const unit = match[2];
  let days = 0;
  
  if (unit === 'min' || unit === 'hour') days = 0;
  else if (unit === 'day') days = n;
  else if (unit === 'week') days = n * 7;
  else if (unit === 'month') days = n * 30;
  
  if (days >= 14) return '#D6493C';
  if (days >= 7) return '#C77A0A';
  return '#9A9CA3';
}

const urgencyDot: Record<string, { bg: string }> = {
  red: { bg: '#D6493C' },
  amber: { bg: '#C77A0A' },
  yellow: { bg: '#E8A838' },
};

export default function AttentionList({ attentionItems, onAssign }: AttentionListProps) {
  const navigate = useNavigate();

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8E8E4' }}
    >
      <div className="px-6 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
        <h2 className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>
          Needs your attention
        </h2>
      </div>
      <div>
        {attentionItems.map((item, i) => (
          <div
            key={item._id}
            className="flex items-center gap-4 px-6"
            style={{
              height: 56,
              borderBottom: i < attentionItems.length - 1 ? '1px solid #E8E8E4' : 'none',
            }}
          >
            <div
              className="shrink-0 rounded-full"
              style={{ width: 8, height: 8, backgroundColor: urgencyDot[item.urgency].bg }}
            />
            <div className="flex-1 min-w-0">
              <span className="text-sm" style={{ color: '#3A3B40' }}>
                {item.text}
              </span>
            </div>
            <div
              className="text-xs shrink-0 tabular"
              style={{ color: ageColor(item.age), minWidth: 80, textAlign: 'right' }}
            >
              {item.age}
            </div>
            {item.assignJob ? (
              <button
                onClick={() => onAssign(item.assignJob!.title, item.assignJob!.address)}
                className="text-xs font-medium px-3 rounded-md shrink-0 transition-colors cursor-pointer hover:bg-blue-100"
                style={{
                  height: 32,
                  backgroundColor: '#EEF4FD',
                  color: '#1668D6',
                  border: '1px solid #D0E3F9',
                }}
              >
                {item.action}
              </button>
            ) : (
              <button
                onClick={() => navigate(`/admin/${item.url}`)}
                className="text-xs font-medium px-3 rounded-md shrink-0 transition-colors cursor-pointer hover:bg-blue-100"
                style={{
                  height: 32,
                  backgroundColor: '#EEF4FD',
                  color: '#1668D6',
                  border: '1px solid #D0E3F9',
                }}
              >
                {item.action}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
