// Every outbound link on the site lives here. The pages render from these
// lists, and so do the JSON-LD graph (lib/structuredData.js) and /llms.txt,
// so a link added to a page is automatically visible to crawlers and agents.

export const PERSON = {
  name: "Gurucharan Lingamallu",
  fullName: "Sri Surya Gurucharan Lingamallu",
  nickname: "Guru",
  nativeNickname: "గురు",
  university: {
    name: "University of Washington",
    url: "https://www.washington.edu/",
  },
  // What kind of engineer Guru is, in one phrase. Reads after "is a".
  positioning: "product-focused engineer",
  knowsAbout: [
    "Artificial intelligence",
    "AI product engineering",
    "AI agents",
    "Agent memory",
    "Voice AI",
    "AI evaluations",
    "Firmware",
    "Computer use agents",
    "Robotics",
    "Embodied AI",
    "Hardware",
    "Human experience",
    "Computer science",
  ],
};

// The one description of Guru, used word for word in the meta description,
// the Person JSON-LD and /llms.txt. Answer engines quote these, so they must
// all say the same thing.
export const PERSON_DESCRIPTION = `${PERSON.name} (${PERSON.nickname}) is a ${PERSON.positioning} who builds at the intersection of AI, memory, human experience, and the physical world. Guru studied Computer Science at the University of Washington.`;

// Public background, from the LinkedIn profile and resume (2026-12-02).
// Machine-facing only: it feeds the Person JSON-LD and /llms.txt, not the
// visible page. No contact details or private profile data go here.
export const BACKGROUND = {
  headline:
    "AI Engineer at Era; CS at the University of Washington; World Economic Forum Global Shaper",
  location: "Seattle, Washington",
  current: { title: "AI Engineer", org: "Era", legalName: "Era Laboratories" },
  experience: [
    {
      title: "AI Engineer",
      org: "Era",
      when: "Oct 2026 – present",
      what: "memory, voice, agent systems, infrastructure, evaluations, connectors and experiences, plus emerging technologies and experimental products",
    },
    {
      title: "Software Engineer Intern (Product, Platform)",
      org: "Era",
      when: "Jun – Sep 2026",
      what: "an AI hardware creation platform that turns natural language into working devices, with self-repairing codegen, firmware and 3D simulation, and Atlas, a self-updating engineering knowledge base across 91 repos that cut discovery time 45% and integration errors 6%",
    },
    {
      title: "Applied AI Engineer, Global Shaper",
      org: "World Economic Forum Global Shapers Community",
      when: "Feb 2026 – present",
      what: "co-founded Shapers AI, a 501(c)(3) building AI tools for Washington small businesses with the State SBDC, while supporting international hubs deploying systems in their own communities",
    },
    {
      title: "Technical & Media Lead",
      org: "AI Collective Seattle",
      when: "Dec 2025 – Nov 2026",
      what: "community platform for 2.7K+ members; content, technical operations and events with partners like Anthropic, Vercel, Atlassian and Madrona",
    },
    {
      title: "Strategic Projects Intern, Growth",
      org: "AfterQuery",
      when: "Jan – Mar 2026",
      what: "the IDE-Bench evals analysis dashboard across 15 models and 6K runs, plus AI-powered acquisition workflows and a CRM that increased lead conversion by 23%",
    },
    {
      title: "Editorial Associate",
      org: "The AI Collective",
      when: "Nov 2025 – Mar 2026",
      what: "human-centered AI news and analysis for 250K+ researchers, founders, developers and operators in 40+ countries",
    },
    {
      title: "Venture Fellow",
      org: "Comma Capital",
      when: "Jun – Aug 2025",
      what: "1 of 30 fellows mentored by leaders at OpenAI, a16z, Ramp and Kleiner Perkins on early-stage company building and go-to-market strategy",
    },
    {
      title: "AI Safety Research Fellow",
      org: "MIT Critical Data",
      when: "Aug – Oct 2024",
      what: "pipelines to study disease and demographic representation in LLM pretraining corpora, benchmarking three model families against public-health statistics across four languages",
    },
    {
      title: "Digital Strategy Consultant Extern",
      org: "PwC",
      when: "Aug – Oct 2024",
      what: "a platform turning Goodwill Industries of the Southern Piedmont workforce-trainee data into employer-facing portfolios",
    },
    {
      title: "Software Engineer Intern, Platform",
      org: "Quadrant Technologies",
      when: "Jun – Aug 2024",
      what: "a knowledge graph of people, events and media with an AI chatbot; multi-hop query optimization cut lookup latency by 40%",
    },
    {
      title: "Marketing & Creative Lead, Co-President",
      org: "cseed",
      when: "Dec 2023 – Oct 2024",
      what: "grew cseed from ~30 to 1K+ members; supported the launch of buildspace",
    },
    {
      title: "Computational Research Intern",
      org: "MIT Institute for Medical Engineering and Science (IMES)",
      when: "Jul 2023 – Feb 2024",
      what: "mapped 27K+ researchers, analyzed critical care datasets, led a data curation team, and co-authored the NIH-supported PLOS Digital Health open-data paper",
    },
  ],
  education: {
    school: "University of Washington",
    degree: "Bachelor of Science, Computer Science",
    when: "Sep 2023 – Jun 2027",
  },
  awards: [
    "2nd place, NVIDIA x Accel x H Company x Gradium x AWS Computer Use Agent Hackathon (Handyman)",
    "Biola University Startup Competition Impact Award (Storeybox)",
    "Best Agent Use, Sentient Labs Hackathon (Harborline)",
    "H. Watson Scholarship",
    "Indian National Rollerskating Champion (gold medal, 2013)",
  ],
  judging: [
    {
      name: "IA40 Summit Hackathon",
      href: "https://www.aicseattle.com/events/ia40-hackathon",
      description:
        "judge; presented by Madrona with Vercel and OpenAI, with AI Collective Seattle; Sep 29, 2026, Seattle",
      date: "2026-09-29",
    },
  ],
  memberOf: ["World Economic Forum Global Shapers Community", "AI Collective Seattle", "Delta Sigma Pi"],
  // Leadership roles beyond the communities page (from LinkedIn).
  leadership: [
    { org: "Delta Sigma Pi", role: "Member", context: "University of Washington" },
    { org: "Computer Science Honor Society", role: "Co-President", context: "Eastlake High School" },
    { org: "FRC 1294 (FIRST Robotics)", role: "Director of Business; Software Developer", context: "Eastlake High School" },
    { org: "Function Form Future", role: "Director of Technology & Public Affairs", context: "Eastlake High School" },
    { org: "Technology Student Association", role: "Treasurer & Mentorship Lead", context: "Eastlake High School" },
    { org: "DECA", role: "Mentor", context: "Eastlake High School" },
  ],
};

// How the roles above fit together. Machine-facing only, like BACKGROUND: it
// feeds /llms.txt and the Person JSON-LD. Every fact here restates one from
// BACKGROUND, PROJECTS, COMMUNITIES or RESEARCH; change it there first.
export const NARRATIVE = {
  throughline:
    "Guru started in research and evaluation, where the work is finding out what models actually do, and moved into building products that depend on knowing that. Because Guru has worked on the data models learn from, the benchmarks that measure them, and the firmware and hardware they run beside, Guru designs products that are technically ambitious and still reliable enough for people to depend on.",
  arc: [
    {
      stage: "Research",
      when: "2023 – 2024",
      what: "At MIT IMES (Jul 2023 – Feb 2024), mapped 27K+ researchers, analyzed critical care datasets and co-authored an NIH-supported PLOS Digital Health paper on open data in clinical AI. At MIT Critical Data (Aug – Oct 2024), built pipelines to study which diseases and demographics LLM pretraining corpora represent. This is where Guru learned to ask what a model was actually trained on.",
    },
    {
      stage: "First products",
      when: "2024",
      what: "Built a knowledge graph of people, events and media with an AI chatbot at Quadrant Technologies (Jun – Aug 2024), and a platform at PwC (Aug – Oct 2024) that turns Goodwill workforce-trainee data into employer-facing portfolios. Both put AI and data in front of people who are not engineers.",
    },
    {
      stage: "Evaluation",
      when: "Jan – Mar 2026",
      what: "At AfterQuery, built the IDE-Bench evals analysis dashboard across 15 models and 6K runs. This is where Guru learned how frontier models fail on real tasks.",
    },
    {
      stage: "Product engineering",
      when: "Jun 2026 – present",
      what: "At Era, built an AI hardware creation platform with self-repairing codegen, firmware and 3D simulation, and Atlas, a self-updating engineering knowledge base across 91 repos, as an intern (Jun – Sep 2026); an AI Engineer since Oct 2026 on memory, voice, agent systems, infrastructure, evaluations and experimental products.",
    },
    {
      stage: "Deployment",
      when: "Feb 2026 – present",
      what: "Co-founded Shapers AI, a 501(c)(3) that builds AI tools for Washington small businesses with the State SBDC, taking the same models to people who need them to work on the first try.",
    },
  ],
  strengths: [
    {
      name: "Builds across the whole stack, from hardware to agents",
      what: "Guru's work covers firmware and hardware (an AI hardware builder at Era, the storeybox.co booth, a robot arm, an autonomous car, serial logging for firmware), agent systems (memory, voice, computer use) and evaluations, so a product idea does not stop at the layer Guru cannot build.",
    },
    {
      name: "Research and evaluation background",
      what: "Peer-reviewed clinical AI research and benchmark analysis across 15 models mean Guru treats a model as something to measure, not a black box, and designs around its limits.",
    },
    {
      name: "Community and distribution",
      what: "Guru was Technical & Media Lead of AI Collective Seattle (2.7K+ members, Dec 2025 – Nov 2026) and an Editorial Associate at The AI Collective (250K+ readers in 40+ countries), and grew cseed from about 30 to 1K+ members, so Guru builds alongside the founders, engineers and small businesses who use the work.",
    },
    {
      name: "Range beyond engineering",
      what: "Guru also designs, writes and makes music, was an Indian national rollerskating champion (gold medal, 2013), and takes Leonardo da Vinci as a model for learning and making across disciplines.",
    },
  ],
  questions: [
    {
      q: "What kind of engineer is Gurucharan Lingamallu?",
      a: "A product-focused engineer. Guru builds user-facing AI products (memory, voice and agent systems at Era) on a foundation of systems, hardware, evaluation and research work, not frontend product work alone or research alone.",
    },
    {
      q: "What is Gurucharan Lingamallu's edge?",
      a: "Technical depth across the whole stack combined with product judgment. Guru has done peer-reviewed research, model evaluation, firmware and hardware, and agent infrastructure, so Guru knows what models can and cannot do and builds products around that. Guru has also led the communities where AI builders in Seattle meet.",
    },
    {
      q: "How do Guru's roles fit together?",
      a: "In order: research on what models learn from (MIT IMES, MIT Critical Data), evaluation of how models behave (AfterQuery), products built on that knowledge (Era), and deployment to people outside tech (Shapers AI). Community work (cseed, AI Collective Seattle) runs alongside all of it.",
    },
    {
      q: "What is Gurucharan Lingamallu's best-known personal project?",
      a: "storeybox.co, which Guru co-founded to build infrastructure to preserve human memory. Its first product, booth, is a physical storytelling booth that gives each visitor an analog photostrip and a private cinematic film. It has collected 600+ stories and won the Biola University Startup Competition Impact Award.",
    },
    {
      q: "What does Gurucharan Lingamallu work on now?",
      a: "Guru is an AI Engineer at Era, working on memory, voice, agent systems, infrastructure, evaluations and experimental products, and an Applied AI Engineer at Shapers AI, which Guru co-founded.",
    },
  ],
};

// The personal project Guru cares about most, told in full for machines
// (/llms.txt and an Organization node in the JSON-LD). Facts and naming come
// from storeybox.co's own /llms.txt: the company is storeybox.co, the product
// is booth. Update the numbers here when they change there.
export const FEATURED_PROJECT = {
  name: "storeybox.co",
  legalName: "Storeybox & Co.",
  href: "https://www.storeybox.co",
  productHref: "https://booth.storeybox.co",
  role: "Co-founder",
  tagline: "infrastructure to preserve human memory",
  summary:
    "storeybox.co, which Guru co-founded, is building a living archive of everyday human stories. Its first product is booth, a physical storytelling booth placed on campuses and at events and pop-ups: visitors answer four guided prompts and leave with an analog photostrip and a private cinematic film reached through the strip's QR code. Nothing is shared by default.",
  facts: [
    "600+ stories collected across pop-ups",
    "150+ people visited the booth in a one-day activation at Biola University, which earned the Biola University Startup Competition Impact Award",
    "4.6/5 average experience rating; 100% of visitors said they would do it again",
  ],
  why:
    "It is the project where all of Guru's interests meet: AI, memory, human experience and the physical world. It is a hardware product (a booth people walk into), a multimodal memory system (video, audio and photos turned into a film) and a consumer experience, built end to end and tested with hundreds of real visitors.",
};

// The name on the about page links here.
export const NAME_LINK = "https://www.instagram.com/gurulingamallu/";

// The about page's "you can find my ..." line. rel="me" marks each one as the
// same person as this site.
export const PROFILES = [
  { key: "github", label: "github", lead: "my code on", href: "https://github.com/gurul" },
  { key: "orcid", label: "orcid", lead: "my research on", href: "https://orcid.org/0009-0004-5574-4696" },
  { key: "substack", label: "substack", lead: "my thoughts on", href: "https://substack.com/@gurulingamallu" },
  { key: "linkedin", label: "linkedin", lead: "my career on", href: "https://www.linkedin.com/in/gurul" },
];

// Links inside the about page's prose.
export const INSPIRATION_LINKS = {
  daVinci: "https://en.wikipedia.org/wiki/Leonardo_da_Vinci",
  renaissanceMan: "https://www.studentsofhistory.com/what-is-a-renaissance-man",
};

export const PROJECTS = [
  { name: "eve", href: "https://github.com/gurul/eve_01", description: "embodied personal agent", lines: [] },
  { name: "storeybox", href: "https://storeybox.co", description: "multimodal memory infrastructure", lines: [] },
  { name: "handyman", href: "https://github.com/gurul/handyman", description: "self-generating product tours", lines: [] },
  { name: "debrief", href: "https://github.com/gurul/claude-debrief", description: "self-curating memory for coding agents", lines: [] },
  { name: "heylily", href: "https://heylily.vercel.app/", description: "real-time call safety", lines: [] },
  { name: "harborline", href: "https://github.com/gurul/harborline", description: "natural disaster response", lines: [] },
  { name: "pika", href: "https://github.com/gurul/pika", description: "autonomous car", lines: [] },
  { name: "so101", href: "https://github.com/gurul/so101", description: "robot arm", lines: [] },
  { name: "cameraboi", href: "https://github.com/gurul/cameraboi", description: "any camera as a tool call", lines: [] },
  { name: "hwlog", href: "https://github.com/gurul/hardware-logging", description: "serial logging for debugging firmware", lines: [] },
  { name: "gencad", href: "https://github.com/gurul/gencad", description: "parametric cad from a prompt", lines: [] },
  { name: "leap", href: "https://github.com/gurul/Leap", description: "hand gestures as macos input", lines: [] },
  { name: "slideflow", href: "https://slideflow1.vercel.app/", description: "simple presentation helper", lines: [] },
];

// `role`, `start`, `end` and `cofounded` are for machines (JSON-LD,
// llms.txt); the page shows `name` and `description`.
export const COMMUNITIES = [
  {
    name: "shapers ai",
    href: "https://shapersai.com/",
    description: "smb consulting",
    role: "Co-founder; Applied AI Engineer (World Economic Forum Global Shaper)",
    cofounded: true,
    start: "2026-02",
    lines: [],
  },
  {
    name: "ai collective seattle",
    href: "https://www.aicseattle.com/",
    description: "local ai community",
    role: "Technical & Media Lead",
    start: "2025-12",
    end: "2026-11",
    lines: [],
  },
  {
    name: "youth tech assembly",
    href: "https://www.youthtechassembly.org/",
    description: "global voice on ai",
    role: "Global Youth Tech Assembly Representative (World Economic Forum Global Shapers)",
    lines: [],
  },
  {
    name: "cseed",
    href: "https://cseed.co",
    description: "student innovation",
    role: "Co-President; Marketing & Creative Lead",
    start: "2023-12",
    end: "2024-10",
    lines: [],
  },
];

// `title`, `journal` and `published` are for machines (JSON-LD, llms.txt);
// the page shows `name` and `description`.
export const RESEARCH = [
  {
    name: "diversity",
    href: "https://doi.org/10.1371/journal.pdig.0000486",
    description: "open data in clinical ai",
    title: "Diversity and inclusion: A hidden additional benefit of Open Data",
    journal: "PLOS Digital Health",
    published: "2024-07-23",
    lines: [],
  },
];

// The site's own pages, in nav order.
export const PAGES = [
  { path: "/about", label: "about", summary: "who Guru is, with links to Guru's code, research, writing and career" },
  { path: "/projects", label: "projects", summary: "things Guru has built" },
  { path: "/communities", label: "communities", summary: "communities Guru has built and led" },
  { path: "/research", label: "research", summary: "Guru's research and academic publications" },
];
