import spanishBlock from "../assets/street/signs/spanish-block.svg";
import spanishScript from "../assets/street/signs/spanish-script.svg";
import italian from "../assets/street/signs/italian.svg";
import japanese from "../assets/street/signs/japanese.svg";
import english from "../assets/street/signs/english.svg";

// The five houses on Calle Cafecito. Colors come straight from the Paper file.
// "sign" is hand painted for one language. Any other language gets lettering in the same colors.
const HOUSES = [
  {
    // Reina's: cobalt, with a red door
    wall: "#1B3FA0", trim: "#FFC233", base: "#D7192B", door: "#D7192B", knocker: "#FFC233",
    roof: 198, doorOn: "left", clockFrame: "#FFC233",
    glass: "#FFE39A", curtains: "#FFFFFF", shutters: "#D7192B",
    pots: [{ x: 36, pot: "#F2A31B", petals: "#D7192B" }, { x: 98, pot: "#FFFFFF", petals: "#FF6FB5" }],
    sign: { language: "spanish", art: spanishScript }, letters: "#FFC233", shadow: "#D7192B",
  },
  {
    // Marco's: mustard, with a cat in the window
    wall: "#F2A31B", trim: "#FFF5E8", base: "#8E2F1E", door: "#1A7A43", knocker: "#FFC233",
    roof: 224, doorOn: "right", clockFrame: "#1B3FA0",
    glass: "#FFE39A", curtains: "#D7192B", shutters: "#1A7A43",
    pots: [], cat: true,
    sign: { language: "italian", art: italian }, letters: "#1C5B36", shadow: "#FFF5E8",
  },
  {
    // Yuki's: pine, with a plum door
    wall: "#134B57", trim: "#8FD0C8", base: "#0B2F38", door: "#7A2E57", knocker: "#FFC233",
    roof: 198, doorOn: "left", clockFrame: "#1B3FA0",
    glass: "#FFE39A", curtains: "#C9A7E8", shutters: "#2C7F86",
    pots: [{ x: 40, pot: "#F2A31B", petals: "#C9A7E8" }],
    sign: { language: "japanese", art: japanese }, letters: "#FFF5E8", shadow: "#7A2E57",
  },
  {
    // Sofia's: rosa, with flowers all along the window
    wall: "#E4007C", trim: "#FFF5E8", base: "#1B3FA0", door: "#1B3FA0", knocker: "#FFC233",
    roof: 214, doorOn: "right", clockFrame: "#1B3FA0",
    glass: "#FFF1C4", curtains: "#17A8C4", shutters: "#1B3FA0",
    pots: [
      { x: 32, pot: "#D7192B", petals: "#FF6FB5" },
      { x: 70, pot: "#17A8C4", petals: "#D7192B" },
      { x: 108, pot: "#FFC233", petals: "#FFFFFF" },
    ],
    sign: { language: "spanish", art: spanishBlock }, letters: "#FFF5E8", shadow: "#1B3FA0",
  },
  {
    // Ben's: brick, with a mustard door
    wall: "#E8502A", trim: "#FFF5E8", base: "#7A1F2B", door: "#FFC233", knocker: "#241033",
    roof: 206, doorOn: "right", clockFrame: "#1B3FA0",
    glass: "#FFF1C4", curtains: "#17A8C4", shutters: "#7A1F2B",
    pots: [{ x: 36, pot: "#1B3FA0", petals: "#FFC233" }, { x: 98, pot: "#E4007C", petals: "#FFFFFF" }],
    sign: { language: "english", art: english }, letters: "#FFF5E8", shadow: "#7A1F2B",
  },
];

// The same person always gets the same house. After five people, the colors repeat.
export function houseFor(personId) {
  return HOUSES[(personId - 1) % HOUSES.length];
}

// What to paint on the wall, in two lines
const PHRASES = {
  spanish: ["Se habla", "español"],
  italian: ["Si parla", "italiano"],
  japanese: ["日本語", "話します"],
  english: ["English", "spoken here"],
  french: ["On parle", "français"],
  portuguese: ["Fala-se", "português"],
};

export function phraseFor(language) {
  return PHRASES[language.toLowerCase()] ?? [language, "spoken here"];
}
