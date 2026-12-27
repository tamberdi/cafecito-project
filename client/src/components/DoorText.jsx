import { listOf, splitLanguages, trade } from "../utils/languages";
import { cityOf, hourIn, isAsleep } from "../utils/localTime";
import Cup from "./Cup";
import Pill from "./Pill";

// The words on the plaque next to a neighbor's door, for each scene.
// We don't know anyone's pronouns, so every sentence uses their name.
function DoorText({ scene, ...props }) {
  if (scene === "closed") return <WhoLivesHere {...props} />;

  const { firstName, neighbor, street, now, titleRef } = props;
  const { iTeach, theyTeach } = trade(street.myLanguages, neighbor.languages);

  if (scene === "knocked") {
    return (
      <Message titleRef={titleRef} title="You knocked" buttons={<Pill kind="rosa" to="/browse">Keep walking</Pill>}>
        <p>{firstName} will hear it next time. You don’t have to wait on the doorstep: the answer will be in your kitchen.</p>
        <p className="text-base text-soft">
          In this demo you play both sides. To answer, choose {firstName} in “Demo as.”
        </p>
      </Message>
    );
  }

  if (scene === "atYourDoor") {
    return (
      <Message
        titleRef={titleRef}
        title={`${firstName} knocked on your door`}
        buttons={<><Pill kind="rosa" to="/dashboard">Go answer</Pill><BackToStreet /></>}
      >
        <p>You can open it or say not today. Both are in your kitchen.</p>
      </Message>
    );
  }

  if (scene === "notNow") {
    const other = someoneElse(street, neighbor.id, now);
    const otherName = other?.name.split(" ")[0];
    return (
      <Message
        titleRef={titleRef}
        title="Not this time"
        buttons={
          <>
            {other && <Pill kind="rosa" to={`/partners/${other.id}`}>Walk to {otherName}’s</Pill>}
            <BackToStreet />
          </>
        }
      >
        <p>
          {firstName} can’t share a table right now. Nobody else sees this, and it isn’t a grade.
          {other && ` ${otherName} is learning ${other.iTeach}, and the light is on.`}
        </p>
      </Message>
    );
  }

  // "open" if you knocked, "yourGuest" if they did. Either way, you have a table.
  return (
    <Message
      titleRef={titleRef}
      title={scene === "open" ? `${firstName} opened the door` : `${firstName}’s door is open`}
      buttons={<><Pill kind="rosa" to="/dashboard">Come in</Pill><BackToStreet /></>}
    >
      <p>
        You two have a table now.{" "}
        {iTeach && theyTeach
          ? `${firstName} brings the ${theyTeach}, you bring the ${iTeach}, and somebody makes the coffee.`
          : "Somebody makes the coffee."}
      </p>
    </Message>
  );
}

// Phones have the menu right below, so they don't need this one
function BackToStreet() {
  return <Pill to="/browse" className="max-sm:hidden">Back to the street</Pill>;
}

function Message({ title, titleRef, buttons, children }) {
  return (
    <>
      <h1 ref={titleRef} tabIndex={-1} className="plaque-title">{title}</h1>
      <div className="mt-2 mb-5 flex flex-col gap-2 font-medium lg:mt-3 lg:text-[22px] lg:leading-[31px]">{children}</div>
      <div className="flex flex-wrap gap-3">{buttons}</div>
    </>
  );
}

// Before you knock: who they are, what they speak, and why this could be a good door
function WhoLivesHere({ neighbor, firstName, clock, asleep, street, titleRef, onKnock, knockError }) {
  const { speaks, learning } = splitLanguages(neighbor.languages);
  const city = neighbor.timezone && cityOf(neighbor.timezone);
  const reason = whyThisDoor(trade(street.myLanguages, neighbor.languages), firstName);

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-2.5 lg:gap-x-5">
        <h1 ref={titleRef} tabIndex={-1} className="plaque-title">{neighbor.name}</h1>
        {city && <p className="text-[15px] font-semibold lg:text-[22px]">{city}, {clock}</p>}
      </div>
      <p className="text-soft font-medium max-lg:hidden lg:text-lg">
        On this street since {new Date(neighbor.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
      </p>

      <div className="my-4 grid items-center gap-x-6 gap-y-3 sm:grid-cols-2 lg:my-5">
        <ul role="list" className="flex flex-col gap-2 lg:gap-4">
          {speaks.length > 0 && <Language cup="fluent" title={`Speaks ${listOf(speaks.map((l) => l.language))}`} detail="First language" />}
          {learning.map((l) => (
            <Language key={l.id} cup={l.level} title={`Learning ${l.language}`} detail={l.level[0].toUpperCase() + l.level.slice(1)} />
          ))}
        </ul>
        {reason && <p className="font-semibold text-leaf max-sm:hidden lg:text-[19px]">{reason}</p>}
      </div>

      {knockError && <p role="alert" className="mb-4 font-semibold text-chile">{knockError}</p>}

      <div className="flex flex-wrap gap-3">
        <Pill kind="rosa" onClick={onKnock} className="max-sm:w-full">Knock</Pill>
        <BackToStreet />
      </div>
      {asleep && <p className="mt-3 font-medium text-soft">{firstName} is probably asleep, so your knock will wait by the door.</p>}
    </>
  );
}

function Language({ cup, title, detail }) {
  return (
    <li className="flex items-center gap-3">
      <Cup level={cup} />
      <div>
        <p className="text-lg/6 font-bold lg:text-[22px]/7">{title}</p>
        <p className="text-base/5 font-medium text-soft lg:text-[17px]/6">{detail}</p>
      </div>
    </li>
  );
}

function whyThisDoor({ iTeach, theyTeach }, name) {
  if (iTeach && theyTeach) return `You’re learning ${theyTeach} and ${name} is learning ${iTeach}. You each have what the other needs.`;
  if (iTeach) return `${name} is learning ${iTeach}, and you speak it.`;
  if (theyTeach) return `You’re learning ${theyTeach}, and ${name} speaks it.`;
  return null;
}

// Another door to try: someone who's up, and learning a language you speak. A match comes first.
function someoneElse(street, notThisId, now) {
  return street.neighbors
    .filter((p) => p.id !== notThisId && !(p.timezone && isAsleep(hourIn(p.timezone, now))))
    .map((p) => ({ ...p, ...trade(street.myLanguages, p.languages) }))
    .filter((p) => p.iTeach)
    .sort((a, b) => Boolean(b.theyTeach) - Boolean(a.theyTeach))[0];
}

export default DoorText;
