
import { useNavigate } from 'react-router-dom';
import { IStatCard } from '@/types';

interface StatCardsProps {
  statCards: IStatCard[];
}

export default function StatCards({ statCards }: StatCardsProps) {
  const navigate = useNavigate();

  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0 rounded-xl overflow-hidden"
      style={{ border: '1px solid #E8E8E4', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
    >
      {statCards.map((stat, i) => (
        <button
          key={stat.label}
          onClick={() => navigate(`/admin/${stat.url}`)}
          className="text-left px-5 py-5 transition-colors cursor-pointer"
          style={{
            borderRight: i < statCards.length - 1 ? '1px solid #E8E8E4' : 'none',
            backgroundColor: '#FFFFFF',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FBFBFA')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
        >
          <div
            className="text-xs font-medium mb-3 uppercase tracking-wide"
            style={{ color: '#9A9CA3', letterSpacing: '0.06em' }}
          >
            {stat.label}
          </div>
          <div className="font-semibold tabular" style={{ fontSize: 28, color: '#16171A', lineHeight: 1 }}>
            {stat.value}
          </div>
          {stat.sub && (
            <div className="text-xs mt-1" style={{ color: '#9A9CA3' }}>
              {stat.sub}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
