export type Status = 'green' | 'amber' | 'red' | 'blue' | 'grey'

const configs: Record<Status, { bg: string; text: string }> = {
  green: { bg: '#ECFAF4', text: '#0F9F6E' },
  amber: { bg: '#FDF6EA', text: '#C77A0A' },
  red: { bg: '#FDEEEC', text: '#D6493C' },
  blue: { bg: '#EEF4FD', text: '#1668D6' },
  grey: { bg: '#F4F4F2', text: '#6B6D75' },
}

export default function StatusBadge({ label, status }: { label: string; status: Status }) {
  const c = configs[status]
  return (
    <span
      className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {label}
    </span>
  )
}
