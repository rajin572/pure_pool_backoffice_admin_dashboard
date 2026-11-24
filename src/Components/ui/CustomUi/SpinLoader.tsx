/**
 * Project loader: the Pure Pool water drop filling and draining with moving
 * waves. Pure SVG + CSS (no JS animation loop), colours match the brand logo.
 */
const DROP =
  "M60 8C60 8 22 52 22 78C22 99 39 114 60 114C81 114 98 99 98 78C98 52 60 8 60 8Z";

// Two-period-wide sine wave (period 60) so shifting by one period loops seamlessly.
const WAVE =
  "M0 0q15 -8 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V130H0Z";

const SpinLoader = () => {
  return (
    <div className="flex h-full w-full justify-center items-center">
      <style>{`
        @keyframes pp-wave-x { from { transform: translateX(0); } to { transform: translateX(-60px); } }
        @keyframes pp-level { from { transform: translateY(96px); } to { transform: translateY(46px); } }
        @keyframes pp-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        .pp-level { animation: pp-level 1.8s ease-in-out infinite alternate; }
        .pp-wave-front { animation: pp-wave-x 1.1s linear infinite; }
        .pp-wave-back { animation: pp-wave-x 1.9s linear infinite reverse; }
        .pp-drop { animation: pp-bob 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .pp-level, .pp-wave-front, .pp-wave-back, .pp-drop { animation: none; }
          .pp-level { transform: translateY(66px); }
        }
      `}</style>
      <svg
        viewBox="0 0 120 120"
        width="72"
        height="72"
        className="w-14 h-14 sm:w-[72px] sm:h-[72px]"
        role="img"
        aria-label="Loading"
      >
        <defs>
          <clipPath id="pp-drop-clip">
            <path d={DROP} />
          </clipPath>
          <linearGradient id="pp-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38c6f4" />
            <stop offset="1" stopColor="#1668d6" />
          </linearGradient>
        </defs>

        <g className="pp-drop">
          <path d={DROP} fill="#e8f4fd" />
          <g clipPath="url(#pp-drop-clip)">
            <g className="pp-level">
              <g className="pp-wave-back" opacity="0.45">
                <path d={WAVE} fill="#38c6f4" transform="translate(-20,-4)" />
              </g>
              <g className="pp-wave-front">
                <path d={WAVE} fill="url(#pp-water)" />
              </g>
            </g>
          </g>
          <path
            d={DROP}
            fill="none"
            stroke="#1668d6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
};

export default SpinLoader;
