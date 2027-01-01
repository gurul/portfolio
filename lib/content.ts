// The single source of facts for the site. Every number, date, role and link
// that appears anywhere must come from here (or from the project's own public
// page or README). Nothing is invented. Change a fact here first.

export type Slug = "storeybox" | "eve" | "handyman" | "heylily" | "harborline" | "slideflow" | "debrief";
export type BenchSlug = "so101" | "pika" | "gencad" | "knob" | "hwlog" | "cameraboi" | "leap";

export const PERSON = {
  name: "Gurucharan Lingamallu",
  fullName: "Sri Surya Gurucharan Lingamallu",
  nickname: "guru",
  native: "గురు",
  line: "I build at the intersection of AI, memory, human experience, and the physical world.",
  now: "AI Engineer at Era",
  location: "Seattle, Washington",
};

export const LINKS = {
  github: "https://github.com/gurul",
  linkedin: "https://www.linkedin.com/in/gurul",
  orcid: "https://orcid.org/0009-0004-5574-4696",
  substack: "https://substack.com/@gurulingamallu",
  instagram: "https://www.instagram.com/gurulingamallu/",
};

export type Project = {
  slug: Slug;
  name: string;
  kind: string;
  blurb: string;
  note?: string;
  href: string;
  hrefLabel: string;
  repo?: string;
  /** page ground and text colour of the world, used by the shell around it */
  ground: string;
  ink: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "storeybox",
    name: "storeybox",
    kind: "multimodal memory infrastructure",
    blurb:
      "a company I co-founded to preserve human memory. its first product is booth: step inside, answer four questions, leave with a photostrip and a private film.",
    note: "Biola University Startup Competition, Impact Award",
    href: "https://booth.storeybox.co",
    hrefLabel: "booth.storeybox.co",
    ground: "#0c0c0b",
    ink: "#ffffff",
  },
  {
    slug: "eve",
    name: "eve",
    kind: "embodied personal agent",
    blurb:
      "a companion that runs on your Mac and answers from your iPhone, by text or the Action Button. it does tasks, runs the lights, watches tickets, and asks before it acts.",
    href: "https://github.com/gurul/eve_01",
    hrefLabel: "github.com/gurul/eve_01",
    repo: "https://github.com/gurul/eve_01",
    ground: "#000000",
    ink: "#ffffff",
  },
  {
    slug: "handyman",
    name: "handyman",
    kind: "self-generating product tours",
    blurb:
      "every website should teach itself. ask a question on any site and a hand points at the real button, one step at a time, with nothing authored in advance.",
    note: "2nd place, NVIDIA x Accel x H Company x Gradium x AWS Computer Use Agent Hack",
    href: "https://github.com/gurul/handyman",
    hrefLabel: "github.com/gurul/handyman",
    repo: "https://github.com/gurul/handyman",
    ground: "#efefed",
    ink: "#17434a",
  },
  {
    slug: "heylily",
    name: "heyLily",
    kind: "real-time call safety",
    blurb:
      "a gentle phone companion for older adults. lily answers unknown callers first and scores the call for scams sentence by sentence, while it is still happening.",
    note: "demoed live at Pioneer Square Labs, covered by GeekWire",
    href: "https://heylily.vercel.app",
    hrefLabel: "heylily.vercel.app",
    repo: "https://github.com/gurul/lilyServes",
    ground: "#fbfbf6",
    ink: "#2f4a3a",
  },
  {
    slug: "harborline",
    name: "harborline",
    kind: "verified disaster intelligence",
    blurb:
      "official alerts, shelters and road risk in one calm view. the database decides what is true; the model only puts it into words.",
    note: "Best Use of the Agent, Sentient Labs Hackathon",
    href: "https://github.com/gurul/harborline",
    hrefLabel: "github.com/gurul/harborline",
    repo: "https://github.com/gurul/harborline",
    ground: "#141414",
    ink: "#ffffff",
  },
  {
    slug: "slideflow",
    name: "slideflow",
    kind: "presentation rehearsal",
    blurb: "practice a talk and see how long you spent on every slide, and what you said on it.",
    href: "https://slideflow1.vercel.app",
    hrefLabel: "slideflow1.vercel.app",
    repo: "https://github.com/gurul/slideflow1",
    ground: "#000000",
    ink: "#ffffff",
  },
  {
    slug: "debrief",
    name: "debrief",
    kind: "self-curating memory for coding agents",
    blurb: "memory that coding agents keep, prune and correct for themselves between sessions.",
    href: "https://github.com/gurul/claude-debrief",
    hrefLabel: "github.com/gurul/claude-debrief",
    repo: "https://github.com/gurul/claude-debrief",
    ground: "#e8553a",
    ink: "#1a0d09",
  },
];

export type BenchItem = { slug: BenchSlug; name: string; kind: string; blurb: string; href: string };

export const BENCH: BenchItem[] = [
  { slug: "so101", name: "so101", kind: "robot arm", blurb: "a leader and follower arm pair. tell it what to do in plain words and it moves while it watches through a camera.", href: "https://github.com/gurul/so101" },
  { slug: "pika", name: "pika", kind: "autonomous car", blurb: "an ELEGOO kit car turned step by step into a self-driving one, over Wi-Fi, with its own sonar and gyro.", href: "https://github.com/gurul/pika" },
  { slug: "gencad", name: "gencad", kind: "parametric CAD from a prompt", blurb: "headless FreeCAD wired to a coding agent, so it can see what it modeled and fix it.", href: "https://github.com/gurul/gencad" },
  { slug: "knob", name: "spotKnob", kind: "a dial for Spotify", blurb: "turn for volume, press to pause, swipe to skip. album art on a round 2.1 inch screen.", href: "https://github.com/gurul/spotify-knob" },
  { slug: "hwlog", name: "hwlog", kind: "serial logging for firmware", blurb: "records every boot, catches the crash, and decodes the backtrace to the line that caused it.", href: "https://github.com/gurul/hardware-logging" },
  { slug: "cameraboi", name: "cameraboi", kind: "any camera as a tool call", blurb: "lets a coding agent look through a USB camera at the thing on the desk.", href: "https://github.com/gurul/cameraboi" },
  { slug: "leap", name: "leap", kind: "hand gestures for the Mac", blurb: "thumbs-up opens the mic, a peace sign pastes, and two hands frame a screenshot.", href: "https://github.com/gurul/Leap" },
];

// Ordered oldest to newest: foundational research to product engineering.
export const WORK = [
  { org: "ATLAS Collaboration", role: "Machine Learning Research Intern", when: "Nov 2021 – Jun 2022", stage: "research", what: "Signal-processing methods across particle physics and gravitational-wave data with UW EPE, a group in the Higgs discovery effort." },
  { org: "Encode AI", role: "Artificial Intelligence Policy Research Fellow", when: "Sep 2022 – Dec 2022", stage: "research", what: "Algorithmic bias and AI governance: how policy and technical decisions shape fairness and accountability." },
  { org: "MIT Institute for Medical Engineering and Science", role: "Computational Research Intern", when: "Jul 2023 – Feb 2024", stage: "research", what: "Mapped 27K+ researchers, analyzed critical care datasets, led the data curation team, and co-authored an NIH-supported PLOS study with 11 citations." },
  { org: "Quadrant Technologies", role: "Software Engineer Intern", when: "Jun 2024 – Aug 2024", stage: "product", what: "A knowledge graph of people, teams, projects, events and media with an AI chatbot. Faster multi-hop queries cut lookup latency 40%." },
  { org: "MIT Critical Data", role: "Artificial Intelligence Safety Research Fellow", when: "Aug 2024 – Oct 2024", stage: "research", what: "Pipelines to study disease and demographic representation in LLM pretraining corpora: three model families, four languages, measured against public-health statistics." },
  { org: "PwC", role: "Digital Strategy Consultant Extern", when: "Aug 2024 – Oct 2024", stage: "product", what: "Designed and pitched a platform that turns Goodwill Industries of the Southern Piedmont trainee data into employer-facing portfolios." },
  { org: "Comma Capital", role: "Venture Fellow", when: "Jun 2025 – Aug 2025", stage: "product", what: "1 of 30 fellows, mentored by leaders at OpenAI, a16z, Ramp and Kleiner Perkins on early-stage company building." },
  { org: "AfterQuery", role: "Strategic Projects Intern", when: "Jan 2026 – Mar 2026", stage: "evaluation", what: "The IDE-Bench eval dashboard: 15 models, 6K runs, 80 tasks. Plus an intelligent CRM that raised lead conversion 23%." },
  { org: "Era", role: "Software Engineer Intern", when: "Jun 2026 – Sep 2026", stage: "product", what: "An AI hardware creation platform with self-repairing codegen, firmware and 3D simulation, and a self-updating engineering knowledge base that cut discovery time 45% and integration errors 6%." },
  { org: "Era", role: "Artificial Intelligence Engineer", when: "Oct 2026 – present", stage: "product", what: "Memory, voice, agent systems, infrastructure, evaluations, connectors and experiences, plus emerging technologies and experimental products." },
] as const;

export const COMMUNITIES = [
  { slug: "shapers", name: "Shapers AI", href: "https://www.shapersai.com", role: "co-founder", when: "Feb 2026 – Dec 2026", started: true, what: "A 501(c)(3) bringing AI tools to local businesses with the Washington SBDC, while supporting international hubs deploying systems in their own communities.", facts: ["501(c)(3)", "partnered with the WA SBDC", "first client: SpringRoll House"] },
  { slug: "cseed", name: "cseed", href: "https://cseed.co", role: "co-president, marketing & creative lead", when: "Dec 2023 – Oct 2024", started: false, what: "Helped grow a student innovation community from about 30 to 1K+ members, led brand and community strategy, and supported the launch of buildspace, a six-week program for students building passion projects.", facts: ["~30 to 1K+ members", "helped launch buildspace"] },
  { slug: "aic", name: "AI Collective Seattle", href: "https://www.aicseattle.com", role: "technical & media lead", when: "Dec 2025 – Nov 2026", started: false, what: "Built the community platform for 2.7K+ members and led content, technical operations and events with partners like Anthropic, Vercel, Atlassian, Confluent and Madrona.", facts: ["2.7K+ members", "judge, IA40 Hackathon", "editorial for 200K+ readers in 40+ countries"] },
  { slug: "globalshapers", name: "Global Shapers", href: "https://www.globalshapers.org", role: "global shaper", when: "Feb 2026 – Dec 2026", started: false, what: "The World Economic Forum's youth network, and the community Shapers AI grew out of.", facts: ["World Economic Forum"] },
] as const;

export const RESEARCH = [
  { title: "Diversity and inclusion: A hidden additional benefit of Open Data", journal: "PLOS Digital Health", published: "2024-07-23", href: "https://doi.org/10.1371/journal.pdig.0000486", line: "Equity is a prerequisite for great science; knowledge shouldn't be siloed." },
];

export const EDUCATION = { school: "University of Washington", degree: "B.S. Computer Science", when: "Sep 2023 – Jun 2027" };

export const AWARDS = [
  { what: "2nd place, Computer Use Agent Hack", by: "NVIDIA x Accel x H Company x Gradium x AWS", for: "handyman" },
  { what: "Impact Award", by: "Biola University Startup Competition", for: "storeybox" },
  { what: "Best Use of the Agent", by: "Sentient Labs Hackathon", for: "harborline" },
  { what: "H. Watson Scholarship", by: "", for: "" },
  { what: "National rollerskating champion, gold", by: "India, 2013", for: "" },
];

// From the about page of the current site. Newest first, except the pinned opener.
export const NARRATIVES = [
  "small giants", "islamic art", "you can see everything", "peddi", "the joy of mathematics", "machines of loving grace", "oppenheimer", "interstellar", "the white tiger", "life of pi", "lord of the flies", "1917", "the bhagavad gita", "becoming nobody", "the odyssey", "the deep learning revolution", "the man who knew infinity", "the imitation game", "inception", "iron man", "dune", "meditations", "the knowledge illusion", "bahubali", "rrr", "kalki", "project hail mary", "percy jackson", "the kane chronicles", "the book thief", "never let me go", "trials of apollo", "divergent", "to kill a mockingbird", "sapiens",
];

export const SITE_URL = (process.env.SITE_URL ?? "https://guru.graystar12.com").replace(/\/+$/, "");
export const DESCRIPTION =
  "Gurucharan Lingamallu (Guru) is a product-focused engineer who builds at the intersection of AI, memory, human experience, and the physical world.";
