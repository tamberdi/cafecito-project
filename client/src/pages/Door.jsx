import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useUser } from "../context/UserContext";
import Doorstep from "../components/Doorstep";
import DoorText from "../components/DoorText";
import EmptyStreet from "../components/EmptyStreet";
import { Sign } from "../components/HouseParts";
import { houseFor } from "../data/houses";
import { splitLanguages } from "../utils/languages";
import { clockIn, hourIn, isAsleep } from "../utils/localTime";
import { useNow } from "../utils/useNow";
import { useStreet } from "../utils/useStreet";

// A neighbor's door. What it shows depends on what's going on between the two of you.
function Door() {
  const id = Number(useParams().id);
  const { userId } = useUser();
  const { street, error, addPartnership } = useStreet();
  const now = useNow();

  const [problem, setProblem] = useState({}); // if a knock fails: which door, who knocked, and what to say
  const [knocks, setKnocks] = useState(0);
  const title = useRef(null);

  // The Knock button disappears once you use it, so move keyboard focus to the new title
  useEffect(() => {
    if (knocks > 0) title.current?.focus();
  }, [knocks]);

  if (id === userId) return <Navigate to="/profile" replace />;
  if (error) return <EmptyStreet role="alert">{error}</EmptyStreet>;
  if (!street) return <EmptyStreet role="status">Walking over. The first visit can take a minute.</EmptyStreet>;

  const neighbor = street.neighbors.find((person) => person.id === id);
  if (!neighbor) {
    return <EmptyStreet>Nobody lives here. <Link to="/browse" className="underline">Back to the street</Link></EmptyStreet>;
  }

  const firstName = neighbor.name.split(" ")[0];
  const look = houseFor(id);
  const language = splitLanguages(neighbor.languages).speaks[0]?.language;
  const clock = neighbor.timezone && clockIn(neighbor.timezone, now);
  const asleep = Boolean(neighbor.timezone) && isAsleep(hourIn(neighbor.timezone, now));
  const scene = sceneFor(street.partnerships, id, userId);

  async function knock() {
    if (!userId) {
      setProblem({ id, userId, text: "First choose who you are in “Demo as,” at the top of the page." });
      return;
    }
    try {
      const partnership = await apiFetch("/partnerships", {
        method: "POST",
        body: JSON.stringify({ userAId: userId, userBId: id }),
      });
      addPartnership(partnership);
      setKnocks(knocks + 1);
    } catch {
      // Don't say why: maybe they closed their shutters to you, and we promised not to tell
      setProblem({ id, userId, text: "Nobody can come to the door right now. Try another house." });
    }
  }

  // On phones: the door, then the text on the pavement below it.
  // On bigger screens: the text hangs on the wall, next to the door.
  return (
    <div className="grid overflow-hidden lg:h-[clamp(600px,100svh-43px,960px)] lg:grid-rows-[minmax(0,1fr)_110px]">
      <title>{`${firstName}’s door | Cafecito`}</title>

      <div className="sidewalk col-start-1 row-start-2 row-end-4 bg-night lg:row-end-3" />

      <Doorstep
        look={look}
        language={language}
        scene={scene}
        clock={clock}
        asleep={asleep}
        className="col-start-1 row-start-1 h-[clamp(220px,100svh-425px,470px)] w-full lg:ml-[54%] lg:h-full lg:w-[40%] xl:w-[34%]"
      />

      <div className="contents lg:z-10 lg:col-start-1 lg:row-start-1 lg:flex lg:min-h-0 lg:w-[54%] lg:max-w-[790px] lg:flex-col lg:justify-end lg:gap-4 lg:pt-6 lg:pb-7 lg:pl-[4.6%]">
        <svg
          viewBox="0 0 360 200"
          preserveAspectRatio="xMinYMid meet"
          aria-hidden="true"
          className="z-10 col-start-1 row-start-1 m-4 w-[50%] max-w-80 lg:m-0 lg:min-h-0 lg:w-full lg:max-w-none lg:grow"
        >
          <Sign look={look} language={language} message={LETTERING[scene]} />
        </svg>

        <div className="plaque z-10 col-start-1 row-start-2 mx-4 mt-8 lg:m-0 lg:shrink-0">
          <DoorText
            scene={scene}
            neighbor={neighbor}
            firstName={firstName}
            clock={clock}
            asleep={asleep}
            street={street}
            now={now}
            titleRef={title}
            onKnock={knock}
            knockError={problem.id === id && problem.userId === userId && problem.text}
          />
        </div>
      </div>

      <Link
        to={`/partners/${id}/shutters`}
        className="z-10 col-start-1 row-start-3 mx-4 my-3 justify-self-start self-center py-1 text-[17px] font-semibold text-lilac underline underline-offset-4 hover:text-white focus-visible:outline-3 focus-visible:outline-cream lg:row-start-2 lg:mx-[4.8%]"
      >
        Something feels wrong? Close your shutters
      </Link>
    </div>
  );
}

// What the lettering on the wall says. For every other scene, it's their sign.
const LETTERING = { knocked: "knock", open: "open", yourGuest: "open" };

// What's going on between the two of you. The newest partnership decides:
//   closed      nothing yet, so you can knock
//   knocked     you knocked, and they haven't answered
//   atYourDoor  they knocked on yours
//   open        you knocked and they opened, so you're partners
//   yourGuest   they knocked and you opened, so you're partners
//   notNow      you knocked and they said not today
function sceneFor(partnerships, neighborId, userId) {
  const newest = partnerships
    .filter((p) => [p.userAId, p.userBId].includes(neighborId) && [p.userAId, p.userBId].includes(userId))
    .sort((a, b) => b.id - a.id)[0];
  if (!newest) return "closed";

  const youKnocked = newest.userAId === userId;
  if (newest.status === "active") return youKnocked ? "open" : "yourGuest";
  if (newest.status === "pending") return youKnocked ? "knocked" : "atYourDoor";

  // "Not today" lasts a week. After that you can knock again.
  const days = (Date.now() - new Date(newest.matchDate)) / (24 * 60 * 60 * 1000);
  if (newest.status === "declined" && youKnocked && days < 7) return "notNow";
  return "closed";
}

export default Door;
