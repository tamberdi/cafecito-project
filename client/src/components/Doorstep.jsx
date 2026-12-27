import { signArt } from "../data/houses";
import { Clock, Door, FlowerPot, OpenDoor, Sill, Window } from "./HouseParts";

const GROUND = 850;
const DOOR_SIZE = 2.41; // the same door as on the street, 2.41 times bigger

// A neighbor's front door up close. "scene" is what's going on between the two of you (see Door.jsx).
// The drawing only measures the space around the door. The wall runs past every edge, so it fills any screen.
function Doorstep({ look, language, scene, clock, asleep, className }) {
  const isOpen = scene === "open" || scene === "yourGuest";
  const board = language?.toLowerCase() === look.sign.language ? look.sign.name : "english";
  const [leftPot, rightPot] = [look.doorstep ?? look.pots[0], look.doorstep ?? look.pots.at(-1)];

  return (
    <svg viewBox="760 0 511 850" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" className={`pointer-events-none overflow-visible ${className}`}>
      <rect x="-5000" y="-2000" width="11000" height="2850" fill={look.wall} />
      <rect x="-5000" y="698" width="11000" height="8" fill={look.trim} />
      <rect x="-5000" y="706" width="11000" height="144" fill={look.base} />

      <g transform={`translate(${isOpen ? 1313 : 1283} 311) scale(1.9)`} className="max-lg:hidden">
        <Window look={look} asleep={asleep} />
        <Sill look={look} />
      </g>

      {/* Doormat */}
      <path d="M905 868h320l36 62H869Z" fill={look.trim} />
      <path d="M885 923h360l-30-48H915ZM1209 880l24 38H897l24-38Z" fill={look.door} fillRule="evenodd" />

      <g transform={`translate(930 ${GROUND}) scale(${DOOR_SIZE})`}>
        {isOpen ? <OpenDoor look={look} /> : <Door look={look} />}
        {scene === "knocked" && <KnockWaves color={look.knocker === look.trim ? "#FFF5E8" : look.knocker} />}
        {scene === "notNow" && <image href={signArt(`${board}-later`)} x="29" y="-140.5" width="100.4" height="89.6" />}
      </g>

      <g transform="translate(860 852) scale(2)"><FlowerPot {...leftPot} /></g>
      {!isOpen && <g transform="translate(1268 852) scale(2)" className="max-lg:hidden"><FlowerPot {...rightPot} /></g>}

      {clock && <g transform="translate(776 330)" className="max-lg:hidden"><Clock time={clock} frame={look.clockFrame} /></g>}
    </svg>
  );
}

// ((( toc toc ))) around the door knocker
function KnockWaves({ color }) {
  return (
    <g fill="none" stroke={color} strokeWidth="4" className="motion-safe:animate-toc">
      {[27.5, 41, 54].map((r) => {
        const x = r * 0.91; // cos and sin of 24 degrees, for a short piece of each circle
        const y = r * 0.41;
        return (
          <path key={r} d={`M${78 + x} ${-164 - y}a${r} ${r} 0 0 1 0 ${2 * y}M${78 - x} ${-164 - y}a${r} ${r} 0 0 0 0 ${2 * y}`} />
        );
      })}
    </g>
  );
}

export default Doorstep;
