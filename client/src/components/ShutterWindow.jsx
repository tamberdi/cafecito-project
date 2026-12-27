// Your own window, looking out at a neighbor's house. "closed" swings the shutters shut.
function ShutterWindow({ mine, theirs, closed, className }) {
  return (
    <svg viewBox="50 60 660 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={`pointer-events-none overflow-visible ${className}`}>
      {/* Your wall, in your house's colors */}
      <rect x="-5000" y="-3000" width="11000" height="3760" fill={mine.wall} />
      <rect x="-5000" y="752" width="11000" height="8" fill={mine.trim} />
      <rect x="-5000" y="760" width="11000" height="3000" fill={mine.base} />

      <rect x="74" y="84" width="612" height="642" fill={mine.trim} />
      <rect x="50" y="726" width="660" height="26" fill={mine.trim} />
      <rect x="50" y="726" width="660" height="26" opacity="0.2" />

      {/* What you can see through the gap: their wall, roof and door */}
      <rect x="100" y="110" width="560" height="590" fill="#FFB25A" />
      <rect x="100" y="396" width="560" height="304" fill={theirs.wall} />
      <rect x="100" y="396" width="560" height="18" fill={theirs.trim} />
      <path d="M354 700V538a28 28 0 0 1 56 0V700Z" fill={theirs.door} />
      <rect x="100" y="670" width="560" height="30" fill="#241033" />

      {/* The right shutter is the left one, mirrored */}
      <Shutter color={mine.shutters} closed={closed} />
      <g transform="translate(760 0) scale(-1 1)"><Shutter color={mine.shutters} closed={closed} /></g>
    </svg>
  );
}

function Shutter({ color, closed }) {
  return (
    <g
      className="motion-safe:transition-transform motion-safe:duration-700"
      style={{ transformOrigin: "100px 0", transform: `scaleX(${closed ? 1.13 : 1})` }}
    >
      <rect x="100" y="110" width="248" height="590" fill={color} />
      <rect x="116" y="126" width="216" height="558" opacity="0.18" />
      <path d="M224 142v518" stroke={color} strokeWidth="196" strokeDasharray="14 22" />
      <rect x="326" y="375" width="14" height="60" rx="4" fill="#FFC233" />
    </g>
  );
}

export default ShutterWindow;
