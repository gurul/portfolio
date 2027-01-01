import { PROJECTS, RESEARCH, WORK } from "@/lib/content";

/** One thing worth pointing at. The first selector that can be brought on screen wins; of several matches, the last. */
export type Stop = { targets: string[]; say: string };
export type Question = {
  ask: string;
  /** typed questions that mean the same thing */
  like: RegExp;
  section: string;
  /** the header link that leads there, used when the section is out of sight */
  lead: { href: string; say: string };
  stops: Stop[];
  done: string;
};

const now = WORK[WORK.length - 1];
const before = [...new Set(WORK.map((w) => w.org))].filter((o) => o !== now.org).reverse();
const paper = RESEARCH[0];
const storeybox = PROJECTS.find((p) => p.slug === "storeybox")!;

export const QUESTIONS: Question[] = [
  {
    ask: "where has Guru worked?",
    like: /work|job|career|experience|compan|intern/i,
    section: "#work",
    lead: { href: "/#work", say: "Work history has its own section. Click work to go there." },
    stops: [{ targets: ["#work nav button"], say: `Every job is on this line, oldest first. Click the last one to see ${now.org}, where Guru is now.` }],
    done: `Guru is an ${now.role} at ${now.org}. Before that: ${before.join(", ")}.`,
  },
  {
    ask: "show me the robots",
    like: /robot|bench|hardware|arm\b|\bcar\b/i,
    section: "#bench",
    lead: { href: "/#bench", say: "The hardware lives on the bench. Click bench to go there." },
    stops: [
      { targets: ["#so101 h3 a"], say: "This is so101, a robot arm that takes instructions in plain words. Its name links to the code." },
      { targets: ["#pika a"], say: "And this is pika, a kit car turned step by step into a self-driving one." },
    ],
    done: "Those are the two robots: so101, the arm, and pika, the car. The rest of the bench is right below them.",
  },
  {
    ask: "where is the research?",
    like: /research|paper|publi|plos|study/i,
    section: "#research",
    lead: { href: "/#about", say: "Research is listed in the about section. Click about to go there." },
    stops: [{ targets: ["#research dd a", "#research a"], say: `Here is the paper, in ${paper.journal}. Click the title to read it.` }],
    done: `"${paper.title}", ${paper.journal}, ${paper.published.slice(0, 4)}.`,
  },
  {
    ask: "what is storeybox?",
    like: /store?y ?box|booth|photo/i,
    section: "#storeybox",
    lead: { href: "/#projects", say: "storeybox is the first project. Click projects to go there." },
    stops: [{ targets: ['#storeybox a[href="/storeybox"]'], say: "This is storeybox. Click its name to open its page." }],
    done: `storeybox is ${storeybox.blurb.replace("I co-founded", "Guru co-founded")}`,
  },
];

export const UNKNOWN = `On this site I only know four questions: ${QUESTIONS.map((q) => `"${q.ask}"`).join(", ")}.`;
