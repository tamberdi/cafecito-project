import EmptyStreet from "../components/EmptyStreet";
import { useStreet } from "../utils/useStreet";
import { listOf, splitLanguages } from "../utils/languages";
import { cityOf } from "../utils/localTime";
import { useState } from "react";
import { Link } from "react-router-dom";

  function Signpost() {
    const { street, error } = useStreet();

    const [theySpeak, setTheySpeak] = useState("");
    const [theyLearn, setTheyLearn] = useState("");


    if (error) return <EmptyStreet role="alert">{error}</EmptyStreet>;
    if (!street) return <EmptyStreet role="status">The street is waking up. The first visit can take a minute.</EmptyStreet>; 

    const alllanguages = street.neighbors.flatMap((person) => person.languages);
    const { speaks,learning } = splitLanguages(alllanguages);
    const spoken = [...new Set(speaks.map((item) => item.language))];
    const learned = [...new Set(learning.map((item) => item.language))];

    const matches = street.neighbors.filter((person) => {
        const speaksIt = theySpeak === "" || person.languages.some((item) => item.isNative && item.language === theySpeak);
        const learnsIt = theyLearn === "" || person.languages.some((item) => !item.isNative && item.language === theyLearn);
        return speaksIt && learnsIt;
    });

    const names = matches.map((person) => person.name.split(" ")[0] + "'s");

    let answer = "No matches like that today";
    if (matches.length === 1) {
        answer = `One house this way: ${names[0]}, in ${cityOf(matches[0].timezone)}`;
    }
    if (matches.length > 1) {
        answer = `${matches.length} houses this way: ${listOf(names)}`;
    }


    return (
    <div>
      {/* The sky, with the signpost on it */}
      <div className="sky-golden flex flex-col overflow-hidden px-4 pt-10 sm:min-h-[min(100svh-225px,770px)] sm:pt-32">
        <h1 className="sr-only">Choose a language</h1>
        <div className="relative mx-auto grid w-full max-w-[912px] grow grid-cols-2 content-start gap-x-5 pb-10 sm:gap-x-8">
                      <Pole />
            <Choices title="They speak" name="speaks" options={spoken} chosen={theySpeak} onChoose={setTheySpeak} arrow="arrow-left flex-row-reverse text-right" />
            <Choices title="They're learning" name="learning" options={learned} chosen={theyLearn} onChoose={setTheyLearn} arrow="arrow-right" />
        </div>
      </div>

      {/* The sidewalk, with the answer on it */}
      <div className="sidewalk flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-night px-6 pt-5 pb-6 sm:px-15 sm:pt-7">
              <p role="status" className="font-sign text-[32px] leading-9 sm:text-[42px] sm:leading-[45px]">{answer}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`${BUTTON} border-cream`} onClick={() => { setTheyLearn(""); setTheySpeak(""); }}>
            Everyone
          </button>
          <ul role="list" className="flex flex-wrap gap-2">
            {matches.map((person) => (
              <li key={person.id}>
                <Link to={`/partners/${person.id}`} className={`${BUTTON} border-mustard bg-mustard text-night`}>
                  Walk to {person.name.split(" ")[0]}'s
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// One side of the signpost: a title, and one arrow for each language
function Choices({ title, name, options, chosen, onChoose, arrow }) {
  return (
    <fieldset className="relative flex min-w-0 flex-col gap-2">
      <legend className="relative street-sign mb-3 w-full text-center text-[clamp(13px,4vw,16px)] font-bold sm:mb-4 sm:text-2xl">{title}</legend>
      {options.map((item) => (
        <label
          key={item}
          className="group cursor-pointer drop-shadow-[5px_7px_0_#24103333]
            has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-enamel"
        >
          <input
            type="radio"
            name={name}
            value={item}
            checked={chosen === item}
            onChange={() => onChoose(item)}
            className="sr-only"
          />
          <span
            className={`${arrow} flex min-h-[max(1.9em,44px)] items-center justify-between gap-1 px-[0.8em] py-2
              bg-cream font-sign text-[clamp(18px,min(5svh,5.5vw),45px)] leading-none wrap-anywhere
              group-has-checked:bg-rosa group-has-checked:text-white`}
          >
            {item}
            <Check />
          </span>
        </label>
      ))}
    </fieldset>
  );
}

// The yellow circle with a check mark. You only see it on the language you chose.
function Check() {
  return (
    <svg viewBox="0 0 34 34" aria-hidden="true" className="invisible size-[0.74em] shrink-0 group-has-checked:visible">
      <circle cx="17" cy="17" r="17" fill="#FFC233" />
      <path d="M9 17l6 7 10-14" fill="none" stroke="#241033" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The look that both kinds of round buttons share
const BUTTON = `inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 px-4 text-lg font-bold sm:px-6
  hover:border-cream hover:bg-cream hover:text-night
  focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-cream`;

// The sun, the pole and the red ball. They're only decoration, so screen readers skip them.
function Pole() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute top-1/2 left-1/2 aspect-square w-[min(500px,90%)] -translate-1/2 rounded-full bg-[#FFF3C4]/60" />
      <div className="absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 border-l-5 border-[#B4562E] bg-[#7A3115] sm:w-7 sm:border-l-9" />
      <div className="absolute -top-4 left-1/2 z-10 size-7 -translate-x-1/2 rounded-full bg-chile sm:-top-6 sm:size-11" />
    </div>
  );
}

export default Signpost;