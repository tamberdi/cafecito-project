// How full the cup is shows how well someone speaks a language
const COFFEE = { beginner: 0.28, intermediate: 0.53, advanced: 0.77, fluent: 1 };

// Decoration only: the level is always written next to it.
function Cup({ level }) {
  const top = 46 - 39 * (COFFEE[level] ?? 0.5);
  const slant = 0.1 * (top - 7); // the cup gets narrower toward the bottom

  return (
    <svg viewBox="0 0 58 51" aria-hidden="true" className="w-12 shrink-0 lg:w-[58px]">
      <circle cx="45" cy="24" r="9.2" fill="none" stroke="#241033" strokeWidth="4.4" />
      <path d="M2.3 2.2h39.4l-4.7 46.2H7Z" fill="#FFFFFF" stroke="#241033" strokeWidth="4.4" />
      <path d={`M${5.3 + slant} ${top}H${38.7 - slant}L34.7 46H9.3Z`} fill="#7A3B17" />
    </svg>
  );
}

export default Cup;
