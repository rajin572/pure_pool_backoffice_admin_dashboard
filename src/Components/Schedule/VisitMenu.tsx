export function EyeBtn({ onClick, title = 'View details' }: { onClick: () => void; title?: string }) {
  return (
    <button onClick={onClick} title={title}
      className="rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer"
      style={{ width: 30, height: 30, color: '#9A9CA3', backgroundColor: 'transparent' }}
      onMouseEnter={(e) => { e.currentTarget.style.color = '#1668D6'; e.currentTarget.style.backgroundColor = '#EEF4FD' }}
      onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9CA3'; e.currentTarget.style.backgroundColor = 'transparent' }}>
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
        <path d="M7.5 1C4 1 1.5 5.5 1.5 5.5S4 10 7.5 10 13.5 5.5 13.5 5.5 11 1 7.5 1Z" stroke="currentColor" strokeWidth="1.3" fill="none" />
        <circle cx="7.5" cy="5.5" r="1.8" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </button>
  )
}
