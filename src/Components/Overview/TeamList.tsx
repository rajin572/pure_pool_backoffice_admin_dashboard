
import { useNavigate } from 'react-router-dom';
import { ITeamMember } from '@/types';

interface TeamListProps {
  teamMembers: ITeamMember[];
}

export default function TeamList({ teamMembers }: TeamListProps) {
  const navigate = useNavigate();

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8E8E4' }}
    >
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid #E8E8E4' }}
      >
        <h2 className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>
          Today's team
        </h2>
        <button
          onClick={() => navigate('/admin/technicians')}
          className="text-xs font-medium cursor-pointer hover:underline"
          style={{ color: '#1668D6' }}
        >
          See all technicians →
        </button>
      </div>
      <div>
        {teamMembers.map((member, i) => (
          <div
            key={member._id}
            className="px-5 py-3.5 flex items-start gap-3"
            style={{
              borderBottom: i < teamMembers.length - 1 ? '1px solid #E8E8E4' : 'none',
            }}
          >
            <div
              className="shrink-0 rounded-full flex items-center justify-center text-xs font-semibold"
              style={{
                width: 34,
                height: 34,
                backgroundColor: '#EEF4FD',
                color: '#1668D6',
              }}
            >
              {member.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium" style={{ color: '#16171A' }}>
                  {member.name}
                </span>
                <span
                  className="text-xs tabular font-medium"
                  style={{ color: '#6B6D75' }}
                >
                  {member.done} of {member.total} done
                </span>
              </div>
              <div
                className="mt-1.5 mb-1.5 h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: '#F4F4F2' }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(member.done / member.total) * 100}%`,
                    backgroundColor: '#1668D6',
                  }}
                />
              </div>
              {member.stale ? (
                <div className="flex items-center gap-1">
                  <div
                    className="rounded-full"
                    style={{
                      width: 6,
                      height: 6,
                      backgroundColor: '#C77A0A',
                      flexShrink: 0,
                    }}
                  />
                  <span className="text-xs" style={{ color: '#C77A0A' }}>
                    {member.location}
                  </span>
                </div>
              ) : (
                <span className="text-xs" style={{ color: '#9A9CA3' }}>
                  {member.location}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
