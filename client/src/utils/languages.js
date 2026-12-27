// Splits a person's languages into the ones they speak and the ones they're learning.
export function splitLanguages(languages) {
  return {
    speaks: languages.filter((l) => l.isNative),
    learning: languages.filter((l) => !l.isNative),
  };
}

// True when two people can teach each other: each one speaks what the other is learning.
export function areMatch(mine, theirs) {
  const me = splitLanguages(mine);
  const them = splitLanguages(theirs);
  return share(me.speaks, them.learning) && share(them.speaks, me.learning);
}

function share(listA, listB) {
  const names = listB.map((l) => l.language.toLowerCase());
  return listA.some((l) => names.includes(l.language.toLowerCase()));
}
