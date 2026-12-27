import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useUser } from "../context/UserContext";
import House from "../components/House";
import { houseFor } from "../data/houses";
import { areMatch, splitLanguages } from "../utils/languages";
import { cityOf, clockIn, hourIn, isAsleep, skyAt } from "../utils/localTime";

function Street() {
  const { userId } = useUser();
  const now = useNow();
  const [neighbors, setNeighbors] = useState(null); // null until they load
  const [myLanguages, setMyLanguages] = useState([]);
  const [error, setError] = useState("");
  const [houseInView, setHouseInView] = useState(0); // for the dots on phones

  useEffect(() => {
    let changed = false; // true if you switch people or leave before the answer arrives

    Promise.all([
      apiFetch(userId ? `/users?currentUserId=${userId}` : "/users"),
      userId ? apiFetch(`/languages/user/${userId}`) : [],
    ])
      .then(([people, languages]) => {
        if (changed) return;
        setNeighbors(people);
        setMyLanguages(languages);
        setError("");
      })
      .catch(() => {
        if (!changed) setError("The street didn't load. Reload the page to try again.");
      });

    return () => { changed = true; };
  }, [userId]);

  if (error) return <EmptyStreet role="alert">{error}</EmptyStreet>;
  if (!neighbors) return <EmptyStreet role="status">The street is waking up. The first visit can take a minute.</EmptyStreet>;

  // Everything the page needs to know about each neighbor right now
  const houses = neighbors.map((person) => {
    const hour = person.timezone ? hourIn(person.timezone, now) : 12;
    return {
      ...person,
      firstName: person.name.split(" ")[0],
      sky: skyAt(hour),
      asleep: isAsleep(hour),
      clock: person.timezone && clockIn(person.timezone, now),
      match: areMatch(myLanguages, person.languages),
    };
  });
  // Your best matches live closest. sort() keeps everyone else in order.
  houses.sort((a, b) => b.match - a.match);

  return (
    <div className="relative">
      <header className="max-sm:sr-only sm:absolute sm:top-5 sm:left-8 sm:z-10 sm:street-sign sm:px-6">
        <h1 className="font-sign text-[42px] leading-[45px]">Calle Cafecito</h1>
        <p className="font-medium">{whoIsUp(houses)}</p>
      </header>

      <ul
        role="list"
        className="flex overflow-x-auto snap-x snap-mandatory sm:snap-none"
        onScroll={(e) => setHouseInView(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {houses.map((neighbor, i) => (
          // Two houses in a row can share a sky, but only the first one gets the sun or moon
          <Neighbor key={neighbor.id} {...neighbor} newSky={neighbor.sky !== houses[i - 1]?.sky} />
        ))}
      </ul>

      <div className="flex justify-center gap-2.5 bg-night py-3.5 sm:hidden" aria-hidden="true">
        {houses.map((neighbor, i) => (
          <span key={neighbor.id} className={`size-2.5 rounded-full ${i === houseInView ? "bg-mustard" : "bg-[#7D6A92]"}`} />
        ))}
      </div>
    </div>
  );
}

// One house, with the person who lives there written on the pavement below it
function Neighbor({ id, firstName, timezone, languages, sky, newSky, asleep, clock, match }) {
  const { speaks, learning } = splitLanguages(languages);

  return (
    <li className="flex flex-col shrink-0 grow basis-full sm:basis-[45%] lg:basis-60 snap-start">
      <div className={`sky-${sky} overflow-hidden h-[clamp(320px,100svh-298px,600px)] sm:h-[clamp(520px,100svh-225px,770px)] sm:pt-34`}>
        <House look={houseFor(id)} language={speaks[0]?.language} clock={clock} sky={sky} newSky={newSky} asleep={asleep} />
      </div>

      <div className={`sidewalk relative grow px-6 pb-3 sm:pb-6 ${match ? "bg-plum" : "bg-night"}`}>
        {match && <Lights />}
        <div className="flex items-center justify-between gap-3 pt-3 sm:pt-4">
          <h2 className="font-sign text-[42px] leading-[45px]">{firstName}</h2>
          <Link
            to={`/partners/${id}`}
            aria-label={`Visit ${firstName}`}
            className={`rounded-full border-2 px-[18px] py-1.5 text-[17px] font-bold hover:border-cream hover:bg-cream hover:text-night focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-cream ${asleep ? "border-cream" : "border-mustard bg-mustard text-night"}`}
          >
            Visit
          </Link>
        </div>
        <p className="font-medium sm:text-lg">
          {timezone && `${cityOf(timezone)}. `}
          {speaks.length > 0 && `Speaks ${listOf(speaks.map((l) => l.language))}`}
        </p>
        {learning.length > 0 && (
          <p className={`sm:text-lg ${match ? "" : "text-lilac"}`}>
            Learning {learning.map((l) => `${l.language}, ${l.level}`).join("; ")}
          </p>
        )}
        {match && <p className="font-bold text-mustard sm:text-lg">You each have what the other needs</p>}
        {clock && <p className="sr-only">It's {clock} there{asleep && ", so they're probably asleep"}.</p>}
      </div>
    </li>
  );
}

// String lights for a neighbor you match with
function Lights() {
  const colors = ["#FFE9A8", "#FFC233", "#FF9E80"];
  return (
    <div className="absolute inset-x-0 -top-2 flex justify-around" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="light" style={{ color: colors[i % 3] }} />
      ))}
    </div>
  );
}

function EmptyStreet({ role, children }) {
  return (
    <div>
      <h1 className="sr-only">Calle Cafecito</h1>
      <div className="sky-night grid place-items-center h-[60svh] p-8 text-center text-balance">
        <p role={role} className="animate-late font-sign text-4xl text-white">{children}</p>
      </div>
      <div className="sidewalk bg-night h-16" />
    </div>
  );
}

// The current time, checked every 15 seconds so the clocks stay right
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15 * 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

// "Three neighbors are up. One is asleep."
function whoIsUp(houses) {
  const numbers = ["Nobody", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const say = (count) => numbers[count] ?? count;
  const asleep = houses.filter((h) => h.asleep).length;
  const up = houses.length - asleep;

  const first = up === 0 ? "Nobody is up." : `${say(up)} ${up === 1 ? "neighbor is" : "neighbors are"} up.`;
  return `${first} ${say(asleep)} ${asleep > 1 ? "are" : "is"} asleep.`;
}

// ["Spanish", "Italian"] becomes "Spanish and Italian"
function listOf(words) {
  return new Intl.ListFormat("en").format(words);
}

export default Street;
