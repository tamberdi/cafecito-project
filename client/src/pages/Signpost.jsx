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
      <h1>Choose a language</h1>

    <fieldset>
        <legend>They Speak</legend>
        {spoken.map((item) => (
            <label key={item}>
                <input
                type="radio"
                name="speaks"
                value={item}
                checked={theySpeak === item}
                onChange={() => setTheySpeak(item)}
                />
                {item}
            </label>
        ))}
    </fieldset>


    <fieldset>
        <legend>They're Learning</legend>
        {learned.map((item) => (
            <label key={item}>
                <input
                type="radio"
                name="learning"
                value={item}
                checked={theyLearn === item}
                onChange={() => setTheyLearn(item)}
                />
                {item}
            </label>
        ))}
    </fieldset>

    <p role="status">{answer}</p>

            <button type="button" onClick={() => { setTheyLearn(""); setTheySpeak(""); }}>
            Everyone
            </button>

     <ul> 
        {matches.map((person) => (
            <li key={person.id}>
             <Link to={`/partners/${person.id}`}>Walk to {person.name.split(" ") [0]}</Link> 
            </li>
        ))}
      </ul>
      
    </div>
  );
}

export default Signpost;
