// Splits a person's languages into the ones they speak and the ones they're learning.
export function splitLanguages(languages) {
  return {
    speaks: languages.filter((l) => l.isNative),
    learning: languages.filter((l) => !l.isNative),
  };
}

// What two people can teach each other. Each part is a language, or undefined if there isn't one.
export function trade(mine, theirs) {
  const me = splitLanguages(mine);
  const them = splitLanguages(theirs);
  return {
    iTeach: inBoth(me.speaks, them.learning),
    theyTeach: inBoth(them.speaks, me.learning),
  };
}

// A match is when both of you have something to teach
export function areMatch(mine, theirs) {
  const { iTeach, theyTeach } = trade(mine, theirs);
  return Boolean(iTeach && theyTeach);
}

function inBoth(listA, listB) {
  const names = listB.map((l) => l.language.toLowerCase());
  return listA.find((l) => names.includes(l.language.toLowerCase()))?.language;
}

// ["Spanish", "Italian"] becomes "Spanish and Italian"
export function listOf(words) {
  return new Intl.ListFormat("en").format(words);
}
