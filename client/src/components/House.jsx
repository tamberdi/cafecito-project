import cat from "../assets/street/cat.svg";
import leaves from "../assets/street/leaves.svg";
import moon from "../assets/street/moon.svg";
import stars from "../assets/street/stars.svg";
import { phraseFor } from "../data/houses";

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
      {language && <Sign look={look} language={language} />}
      <Window x={windowX} look={look} asleep={asleep} />
      <Door x={doorX} look={look} />
      {clock && <Clock x={doorX} time={clock} frame={look.clockFrame} />}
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
    return (
      <>
        {[-360, 0, 360].map((x) => <image key={x} href={stars} x={x} y="0" width="360" height="214" />)}
        {newSky && <image href={moon} x="283" y="111" width="60" height="60" />}
      </>
    );
  }
  return null;
}

// The language each neighbor speaks, painted on the wall
function Sign({ look, language }) {
  if (look.sign.language === language.toLowerCase()) {
    return <image href={look.sign.art} x="0" y="240" width="360" height="200" />;
  }

  return phraseFor(language).map((line, row) => {
    const size = Math.min(84, 640 / line.length);
    const position = { x: 180, y: look.roof + 104 + row * 82, fontSize: size, textAnchor: "middle" };
    return (
      <g key={line} className="font-sign">
        <text {...position} dx="6" dy="6" fill={look.shadow}>{line}</text>
        <text {...position} fill={look.letters}>{line}</text>
      </g>
    );
  });
}

function Door({ x, look }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-12 770V558a68 68 0 0 1 136 0V770Z" fill={look.trim} />
      <path d="M0 770V558a56 56 0 0 1 112 0V770Z" fill={look.door} />
      <path d="M16 578h36v62H16ZM16 654h36v92H16ZM60 578h36v62H60ZM60 654h36v92H60Z" opacity="0.17" />
      <path d="M55 520h2v250h-2Z" opacity="0.25" />
      <circle cx="78" cy="600" r="8" fill={look.knocker} />
      <circle cx="78" cy="612" r="8" fill="none" stroke={look.knocker} strokeWidth="4" />
    </g>
  );
}

function Window({ x, look, asleep }) {
  return (
    <g transform={`translate(${x} 460)`}>
      <rect width="136" height="152" fill={look.trim} />
      {asleep ? (
        <>
          {/* Closed shutters */}
          <rect x="10" y="10" width="116" height="132" fill={look.shutters} />
          <path d="M39 20v109M97 20v109" stroke="#000000" strokeWidth="46" strokeDasharray="5 8" opacity="0.2" />
          <path d="M67 10h2v132h-2Z" opacity="0.35" />
        </>
      ) : (
        <>
          {/* Lamp light, open curtains and the window bars */}
          <rect x="10" y="10" width="116" height="132" fill={look.glass} />
          <path d="M10 10h44L36 80 10 106ZM126 10H82l18 70 26 26Z" fill={look.curtains} />
          <path d="M66 10h4v132h-4ZM10 74h116v4H10Z" fill={look.trim} />
        </>
      )}
      <rect x="-8" y="142" width="152" height="12" fill={look.trim} />
      {look.pots.map((flowers) => <FlowerPot key={flowers.x} {...flowers} />)}
      {look.cat && <image href={cat} x="53" y="63" width="66" height="114" />}
    </g>
  );
}

function FlowerPot({ x, pot, petals }) {
  const flowers = [[-15, -56], [-4, -66], [9, -62], [18, -50], [2, -50]];
  return (
    <g transform={`translate(${x} 142)`}>
      <path d="M-15-24h30l-4 24h-22ZM-17-29h34v7h-34Z" fill={pot} />
      <image href={leaves} x="-32" y="-59" width="64" height="40" />
      {flowers.map(([cx, cy]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r="6" fill={petals} />
          <circle cx={cx} cy={cy} r="2.2" fill="#FFC233" />
        </g>
      ))}
    </g>
  );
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

function Clock({ x, time, frame }) {
  return (
    <g transform={`translate(${x} 436)`}>
      <rect x="2.5" y="2.5" width="107" height="43" rx="3" fill="#FFFFFF" stroke={frame} strokeWidth="5" />
      <text x="56" y="24" dominantBaseline="central" textAnchor="middle" fontSize="20" fontWeight="700" fill="#12307E">
        {time}
      </text>
    </g>
  );
}

export default House;
