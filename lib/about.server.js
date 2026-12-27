import { INSPIRATION_LINKS, NAME_LINK, PERSON, PERSON_DESCRIPTION, PROFILES } from "./content";
import { getYearContributionCount } from "./github.server";
import { pageData } from "./pageData.server";

// Shown after the static "narratives experienced:" label. The line opens on
// the first entry, and that is locked to PINNED_NARRATIVE: it is spread in
// ahead of the list, so adding to the list can never displace it. Everything
// after it is newest first; add new entries at the top of the list below.
const PINNED_NARRATIVE = { title: "small giants" };
const NARRATIVES = [
  PINNED_NARRATIVE,
  { title: "islamic art" },
  { title: "you can see everything" },
  { title: "peddi" },
  { title: "the joy of mathematics" },
  { title: "machines of loving grace" },
  { title: "oppenheimer" },
  { title: "interstellar" },
  { title: "the white tiger" },
  { title: "life of pi" },
  { title: "lord of the flies" },
  { title: "1917" },
  { title: "the bhagavad gita" },
  { title: "becoming nobody" },
  { title: "the odyssey" },
  { title: "the deep learning revolution" },
  { title: "the man who knew infinity" },
  { title: "the imitation game" },
  { title: "inception" },
  { title: "iron man" },
  { title: "dune" },
  { title: "meditations" },
  { title: "the knowledge illusion" },
  { title: "bahubali" },
  { title: "rrr" },
  { title: "kalki" },
  { title: "project hail mary" },
  { title: "percy jackson" },
  { title: "the kane chronicles" },
  { title: "the book thief" },
  { title: "never let me go" },
  { title: "trials of apollo" },
  { title: "divergent" },
  { title: "to kill a mockingbird" },
  { title: "sapiens" },
];

export async function loadAbout(path) {
  return {
    ...pageData({ path, canonical: "/about", description: PERSON_DESCRIPTION }),
    contributions: await getYearContributionCount(),
    fullName: PERSON.fullName,
    nameLink: NAME_LINK,
    inspiration: INSPIRATION_LINKS,
    profiles: PROFILES,
    narratives: NARRATIVES,
  };
}
