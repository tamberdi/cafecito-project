import cat from "../assets/street/cat.svg";
import leaves from "../assets/street/leaves.svg";
import twoCups from "../assets/street/two-cups.svg";
import { phraseFor, signArt } from "../data/houses";

// The pieces every house is built from. The street uses them small, and the door page uses them big.
// Each one is drawn from its own corner, so to place it, wrap it in <g transform="translate(x y) scale(size)">.

// Lettering on the wall, on a space 360 wide and 200 tall.
// "message" is what it says: the language they speak, "knock" for toc toc, or "open" for come in.
export function Sign({ look, language, message = "sign" }) {
  if (language?.toLowerCase() === look.sign.language) {
    const name = message === "sign" ? look.sign.name : `${look.sign.name}-${message}`;
    return <image href={signArt(name)} width="360" height="200" />;
  }

  // No hand-painted sign for this language, so letter it in the house's own colors
  return phraseFor(language, message).map((line, row) => {
    const size = Math.min(84, 640 / line.length);
    const position = { x: 180, y: 74 + row * 82, fontSize: size, textAnchor: "middle" };
    return (
      <g key={line} className="font-sign">
        <text {...position} dx="6" dy="6" fill={look.shadow}>{line}</text>
        <text {...position} fill={look.letters}>{line}</text>
      </g>
    );
  });
}

// Starts at the bottom left corner of the door, on the ground
export function Door({ look }) {
  return (
    <>
      <path d="M-12 0V-212a68 68 0 0 1 136 0V0Z" fill={look.trim} />
      <path d="M0 0V-212a56 56 0 0 1 112 0V0Z" fill={look.door} />
      <path d="M16-192h36v62H16ZM16-116h36v92H16ZM60-192h36v62H60ZM60-116h36v92H60Z" opacity="0.17" />
      <path d="M55-250h2V0h-2Z" opacity="0.25" />
      <circle cx="78" cy="-170" r="8" fill={look.knocker} />
      <circle cx="78" cy="-158" r="8" fill="none" stroke={look.knocker} strokeWidth="4" />
    </>
  );
}

// The same door, open, with coffee waiting inside
export function OpenDoor({ look }) {
  return (
    <>
      <path d="M-12 0V-212a68 68 0 0 1 136 0V0Z" fill={look.trim} />
      <path d="M0 0V-212a56 56 0 0 1 112 0V0Z" fill="#FFD98A" />
      <path d="M0-51h112V0H0Z" fill="#E8A24C" />

      {/* Lamp */}
      <path d="M54.5-268h3v64h-3Z" fill="#241033" />
      <path d="M49-205h14l9 18H40Z" fill={look.base} />
      <circle cx="56" cy="-185" r="6" fill="#FFFFFF" />

      {/* Table for two */}
      <path d="M26-65h5V0h-5ZM81-65h5V0h-5Z" fill="#241033" />
      <path d="M20-87h72v6H20Z" fill="#A8005B" />
      <path d="M20-81h72v16H20Z" fill="#E4007C" />
      <image href={twoCups} x="18.7" y="-127.8" width="74.7" height="43.6" />

      {/* The door itself, swung open */}
      <path d="M114-214l42 18V16L114 0Z" fill={look.door} />
      <path d="M122-182l26 12v55l-26-3ZM122-103l26 3v87l-26-7Z" opacity="0.17" />

      {/* Light falling on the pavement */}
      <path d="M0 0h112l50 46H-50Z" fill="#FFD98A" opacity="0.45" />
    </>
  );
}

// Starts at the top left corner of the window frame
export function Window({ look, asleep }) {
  return (
    <>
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
    </>
  );
}

// What's on the window sill
export function Sill({ look }) {
  return (
    <>
      {look.pots.map((flowers) => (
        <g key={flowers.x} transform={`translate(${flowers.x} 142)`}><FlowerPot {...flowers} /></g>
      ))}
      {look.cat && <image href={cat} x="53" y="63" width="66" height="114" />}
    </>
  );
}

// Starts at the middle of the pot's base
export function FlowerPot({ pot, petals }) {
  const flowers = [[-15, -56], [-4, -66], [9, -62], [18, -50], [2, -50]];
  return (
    <>
      <path d="M-15-24h30l-4 24h-22ZM-17-29h34v7h-34Z" fill={pot} />
      <image href={leaves} x="-32" y="-59" width="64" height="40" />
      {flowers.map(([cx, cy]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r="6" fill={petals} />
          <circle cx={cx} cy={cy} r="2.2" fill="#FFC233" />
        </g>
      ))}
    </>
  );
}

// The time where they live, in a frame 112 wide and 48 tall
export function Clock({ time, frame }) {
  return (
    <>
      <rect x="2.5" y="2.5" width="107" height="43" rx="3" fill="#FFFFFF" stroke={frame} strokeWidth="5" />
      <text x="56" y="24" dominantBaseline="central" textAnchor="middle" fontSize="20" fontWeight="700" fill="#12307E">
        {time}
      </text>
    </>
  );
}
