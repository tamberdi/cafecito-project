import moon from "../assets/street/moon.svg";
import stars from "../assets/street/stars.svg";
import { Clock, Door, Sign, Sill, Window } from "./HouseParts";

// One house on the street, on a drawing 360 wide and 572 tall.
// The wall runs past both edges, so a wide column shows more wall instead of a gap.
const WIDE = { x: -1912, width: 4200 };
const GROUND = 770;

// Decoration only: screen readers skip it, because the same facts are in the text below the house.
function House({ look, language, clock, sky, newSky, asleep }) {
  const doorX = look.doorOn === "left" ? 34 : 214;
  const windowX = look.doorOn === "left" ? 196 : 30;

  return (
    <svg viewBox="0 198 360 572" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="block size-full overflow-visible">
      <SkyDrawings sky={sky} newSky={newSky} />

      {/* Wall, roof trim and the painted band at the bottom */}
      <rect {...WIDE} y={look.roof} height={GROUND - look.roof} fill={look.wall} />
      <rect {...WIDE} y={look.roof} height="26" fill={look.trim} />
      <path d={`M-1912 ${look.roof + 31}h4200`} stroke={look.trim} strokeWidth="10" strokeDasharray="12" />
      <rect {...WIDE} y="640" height="8" fill={look.trim} />
      <rect {...WIDE} y="648" height="122" fill={look.base} />

      {sky === "night" && <Lamp y={look.roof} />}
      {language && <g transform="translate(0 240)"><Sign look={look} language={language} /></g>}
      <g transform={`translate(${windowX} 460)`}><Window look={look} asleep={asleep} /><Sill look={look} /></g>
      <g transform={`translate(${doorX} ${GROUND})`}><Door look={look} /></g>
      {clock && <g transform={`translate(${doorX} 436)`}><Clock time={clock} frame={look.clockFrame} /></g>}
    </svg>
  );
}

function SkyDrawings({ sky, newSky }) {
  if (sky === "day") {
    return <path d="M150 190q18-22 40-8q14-22 40-6q26-2 22 18H150Z" fill="#FFFFFF" opacity="0.9" />;
  }
  if (sky === "golden" && newSky) {
    return <circle cx="300" cy="150" r="50" fill="#FFF0B8" />;
  }
  if (sky === "night") {
    // The same patch of stars, repeated so it fills wide and tall screens
    const across = [-360, 0, 360];
    const up = [0, -214, -428];
    return (
      <>
        {up.map((y) => across.map((x) => <image key={`${x} ${y}`} href={stars} x={x} y={y} width="360" height="214" />))}
        {newSky && <image href={moon} x="283" y="111" width="60" height="60" />}
      </>
    );
  }
  return null;
}

// Comes on at night, so the sign can be read in the dark
function Lamp({ y }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M110 42h74l126 200H10Z" fill="#FFE9A8" opacity="0.15" />
      <path d="M132 20h30l12 22h-54Z" fill="#FFC233" />
    </g>
  );
}

export default House;
