// All site copy lives in this file. Pages read from it and hold no facts of their own.
// Source of truth for the facts: the two CVs in Dropbox (AI Engineering and Executive).
// Run `pnpm sync-cv` after changing a CV so the downloads and dates stay current.
import cvFiles from "./cv-files.json";

export type ProfileId = "engineering" | "executive";

export const site = {
  url: "https://tonybakercv.work",
  repo: "https://github.com/bakertony-hash/TonyBakerReactCV",
};

export const person = {
  name: "Tony Baker",
  monogram: "TB",
  location: "Auckland, New Zealand",
  email: "tony@tonybaker.co.nz",
  phone: "+64 20 111 1721",
  linkedin: "linkedin.com/in/tony-baker-nz",
  github: "github.com/bakertony-hash",
  /** Third-person summary for search engines and AI tools. Not shown on the pages. */
  description:
    "Tony Baker is an AI engineer and software architect in Auckland, New Zealand, and the former Managing Director of TESLA Forecasting's Asia-Pacific business.",
  /** Occupations for structured data: the current role first, then the executive one. */
  occupations: ["AI Engineer and Software Architect", "Managing Director"],
  /** The JPEG is for structured data. The page shows the smaller WebP. */
  photo: "/tony-baker.jpg",
  photoWebp: "/tony-baker.webp",
  education:
    "Bachelor of Computing and Mathematical Sciences (First Class Honours), Computer Software Engineering, University of Waikato, 1999. Best Presentation Award in Computing and Mathematical Sciences, 1998.",
};

/**
 * A number worth showing as a tile. Each is written once and referenced by id.
 * `counts` makes the number count up as it scrolls in. Turn it off for years, very small amounts
 * and values where the digits are not a quantity, such as "7 figures".
 */
export type Fact = { value: string; label: string; counts: boolean };

export const facts = {
  clients: {
    value: "41",
    label: "clients across six countries, grown from zero",
    counts: true,
  },
  revenue: {
    value: "NZ$1.6M",
    label: "approximate annual recurring revenue by January 2024",
    counts: true,
  },
  team: {
    value: "10",
    label: "people in a multidisciplinary team, every member retained over a decade",
    counts: true,
  },
  transpower: {
    value: "7 figures",
    label: "five-year forecasting contract with Transpower, New Zealand's electricity system operator",
    counts: false,
  },
  invoiceMatch: {
    value: "99.5%",
    label: "of an AI agent's proposed invoice forwards matched the finance team's filing decisions",
    counts: true,
  },
  mcpTools: {
    value: "60+",
    label: "MCP tools that open an art marketplace to AI assistants",
    counts: true,
  },
  ensembleTime: {
    value: "<1 min",
    label: "ensemble forecasting time, down from about 25 minutes",
    counts: false,
  },
  aiAdoption: {
    value: "100%",
    label: "of forecasting engineers adopted AI-assisted development",
    counts: true,
  },
} satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

export type StatGroup = { facts: FactId[]; source: string };

export type Profile = {
  id: ProfileId;
  path: string;
  /** Short name used in the header switch and buttons. */
  name: string;
  headline: string;
  intro: string;
  /** Tab on the landing page. `action` is the button that opens the profile page. */
  door: { summary: string; action: string; proof: string[] };
  cv: { label: string; file: string; pages: number; bytes: number; updated: string };
  stats: StatGroup;
  otherProfilePrompt: string;
  meta: { title: string; description: string; image: string };
};

export const profiles: Record<ProfileId, Profile> = {
  engineering: {
    id: "engineering",
    path: "/engineering",
    name: "AI Engineering",
    headline: "AI engineer and software architect.",
    intro:
      "I work directly with customers to identify where AI can help, test it against real data and build it into production systems.",
    door: {
      summary:
        "Hands-on design and build of AI agents and the production systems around them.",
      action: "Case studies and career",
      proof: [
        "Led delivery of an accounts payable AI agent. In the held-out test month, 99.5% of proposed invoice forwards matched the finance team's filing decisions.",
        "Built a startup's art marketplace as sole developer in less than two months, including an MCP server with more than 60 tools.",
        "Cut ensemble forecasting time at Yes Energy from about 25 minutes to under a minute.",
      ],
    },
    cv: { label: "AI Engineering CV", pages: 2, ...cvFiles.engineering },
    stats: {
      facts: ["invoiceMatch", "mcpTools", "ensembleTime", "aiAdoption"],
      source:
        "Source: AI Engineering CV. The 99.5% figure is from the held-out test month.",
    },
    otherProfilePrompt: "Hiring a leader? See the Executive profile",
    meta: {
      title: "Tony Baker | AI Engineer and Software Architect",
      description:
        "Tony Baker is an AI engineer and software architect in Auckland. He builds AI agents and production systems. Case studies, skills and a downloadable CV.",
      image: "/og-engineering.png",
    },
  },
  executive: {
    id: "executive",
    path: "/executive",
    name: "Executive",
    headline: "Managing director and technology leader.",
    intro:
      "I built and led TESLA Forecasting's Asia-Pacific business as Regional Director and Managing Director. I decide what to build from customer, market and commercial needs, and now advise businesses on where to invest in AI.",
    door: {
      summary:
        "Running a regional software business: its P&L, its team and its product decisions.",
      action: "Track record and career",
      proof: [
        "Grew TESLA Forecasting's Asia-Pacific business from zero to 41 clients across six countries.",
        "Reached approximately NZ$1.6 million in annual recurring revenue by January 2024.",
        "Built a multidisciplinary team of 10 and retained every team member over a decade.",
      ],
    },
    cv: { label: "Executive CV", pages: 2, ...cvFiles.executive },
    stats: {
      facts: ["clients", "revenue", "team", "transpower"],
      source: "Source: Executive CV. The revenue figure is approximate.",
    },
    otherProfilePrompt: "Hiring an engineer? See the AI Engineering profile",
    meta: {
      title: "Tony Baker | Managing Director and Technology Leader",
      description:
        "Tony Baker is a technology leader in Auckland who built TESLA Forecasting's Asia-Pacific business to 41 clients across six countries. Downloadable CV.",
      image: "/og-executive.png",
    },
  },
};

export const profileList: Profile[] = [profiles.engineering, profiles.executive];

export const home = {
  location: `Based in ${person.location}`,
  headline: "I build software that businesses run on. I have run the business too.",
  intro:
    "AI engineer and software architect, and former Managing Director of TESLA Forecasting's Asia-Pacific business. Pick the profile that matches the role you are hiring for.",
  doorsTitle: "Start with the role you are hiring for.",
  stats: {
    facts: ["clients", "revenue", "invoiceMatch", "aiAdoption"],
    source:
      "Source: Tony's CVs. Client count and revenue as at January 2024. The 99.5% figure is from testing on a month of real emails.",
  } satisfies StatGroup,
  glanceTitle: "My career in six steps.",
  glance: [
    { years: "1997 – 2002", role: "Software developer and engineer", org: "New Zealand and United Kingdom" },
    { years: "2002 – 2010", role: "Technical Manager", org: "TESLA Europe, London" },
    { years: "2010 – 2021", role: "Regional Director", org: "TESLA Asia Pacific, Auckland" },
    { years: "2021 – 2024", role: "Managing Director", org: "TESLA Asia Pacific, Auckland" },
    { years: "2024 – 2026", role: "Distinguished Engineer", org: "Yes Energy" },
    { years: "2026 – now", role: "Independent contractor and startup advisor", org: "AI New Zealand and an art marketplace startup" },
  ],
  meta: {
    title: "Tony Baker | AI Engineer and Technology Leader",
    description:
      "Tony Baker, Auckland. AI engineer and software architect, and former Managing Director of TESLA Forecasting's Asia-Pacific business. Two profiles, two CVs.",
    image: "/og-home.png",
  },
};

/** One step in a left-to-right system diagram. */
export type FlowStep = { title: string; detail: string; emphasis?: "key" | "outcome" };

export type CaseStudy = {
  id: string;
  context: string;
  title: string;
  tags: string[];
  flow?: { label: string; steps: FlowStep[]; alternative: FlowStep; note: string };
  sections: { label: string; text: string }[];
  outcome: { label: string; text: string };
};

export const caseStudiesTitle = "Three systems, start to finish.";

export const caseStudies: CaseStudy[] = [
  {
    id: "ap-agent",
    context: "AI New Zealand · Technical Lead · Oct – Nov 2026",
    title: "Accounts payable AI agent.",
    tags: [
      "Python",
      "Azure Functions",
      "Microsoft Graph",
      "Azure AI Foundry",
      "Entra ID",
      "Azure SQL",
      "Power BI",
    ],
    flow: {
      label: "How an email moves through the agent",
      steps: [
        { title: "Supplier mailbox", detail: "Email arrives" },
        { title: "Python Azure Function", detail: "Reads mail through Microsoft Graph" },
        { title: "Nine pre-model checks", detail: "Malware, sender, prompt injection, duplicates" },
        { title: "Azure AI Foundry model", detail: "Classifies the email, with no access to tools" },
        { title: "Confidence threshold", detail: "Set from token probabilities", emphasis: "key" },
        { title: "Forward the PDF", detail: "To the existing capture system", emphasis: "outcome" },
      ],
      alternative: { title: "Leave for finance", detail: "Uncertain cases stay with the team" },
      note: "Every decision is logged in Azure SQL and shown in a Power BI work queue for finance.",
    },
    sections: [
      {
        label: "Problem",
        text: "A New Zealand food exporter's finance team handles about 20,000 supplier invoices a year. The agent had to work with the team's existing capture system.",
      },
      {
        label: "Approach",
        text: "A Python Azure Function reads mail through Microsoft Graph. An Azure AI Foundry model classifies each email without access to tools. Python forwards eligible PDFs and leaves uncertain cases for finance.",
      },
      {
        label: "Safeguards",
        text: "Nine pre-model checks, including malware, sender verification, prompt injection and duplicate detection. A named approver for new suppliers and bank account changes. Mailbox access restricted with an Entra managed identity and Exchange Online role-based access controls.",
      },
      {
        label: "Evaluation",
        text: "Evaluated against approximately 10,000 historical emails. Replaced the model's near-constant confidence score with token probabilities to set the threshold for automatic forwarding.",
      },
    ],
    outcome: {
      label: "Result",
      text: "In the held-out month, 99.5% of proposed invoice forwards matched the finance team's filing decisions. Model cost was about US$0.002 per email.",
    },
  },
  {
    id: "marketplace",
    context: "Advisor to the CEO and Technical Lead · Oct 2026 – present",
    title: "An art marketplace, built in less than two months.",
    tags: [
      "TypeScript",
      "React Router",
      "Postgres",
      "Cloudflare Workers",
      "Stripe Connect",
      "MCP",
      "Vitest",
      "Playwright",
    ],
    sections: [
      {
        label: "What it is",
        text: "A B2C startup's New Zealand marketplace where emerging artists sell original work direct to buyers. In final pre-launch testing. I also advise the CEO on strategy across marketing, finance, customer support and operations.",
      },
      {
        label: "Build",
        text: "Sole developer of the whole marketplace: artist onboarding, listings, cart and checkout, courier shipping quotes, returns, refunds and artist payouts.",
      },
      {
        label: "Payments",
        text: "Stripe Connect holds each artist's money until the buyer confirms delivery. The business can adjust fraud and payout limits without a developer.",
      },
      {
        label: "AI features",
        text: "Plain-language search, a help assistant, drafted image descriptions and room previews of each artwork. An MCP server with OAuth sign-in and more than 60 tools opens the marketplace to assistants such as Claude and ChatGPT.",
      },
    ],
    outcome: {
      label: "How it was built",
      text: "Directed AI coding agents (Claude Code, Codex, Cursor) throughout, backed by automated unit, database and browser tests. Delivered in five staged releases that each needed sign-off.",
    },
  },
  {
    id: "forecasting",
    context: "Yes Energy · Distinguished Engineer · May 2024 – Aug 2026",
    title: "Forecasting services that analysts run themselves.",
    tags: ["Microservices", "Performance", "Azure DevOps", "Vector search", "RAG"],
    sections: [
      {
        label: "Problem",
        text: "Analysts spent hours coordinating with other teams to configure a forecast.",
      },
      {
        label: "Approach",
        text: "Built forecasting microservices for setup, scheduling, aggregation and ensemble processing. Replaced thousands of lines of manual configuration with a small, automatically generated file.",
      },
      {
        label: "Performance",
        text: "Cut weather ensemble forecasting time from about 25 minutes to under a minute. Reduced one API response time from 140 seconds to 25 seconds. Reduced database CPU demand by about 10–15% on a large production system.",
      },
      {
        label: "Applied AI",
        text: "Built a proof-of-concept chatbot for RTO Insider using approximately 20,000 energy news articles, with vector search, query rewriting and checks on retrieval quality and safety.",
      },
    ],
    outcome: {
      label: "Result",
      text: "Analysts configure forecasts in about 10 minutes. All forecasting engineers in Asia-Pacific and the US adopted AI-assisted development.",
    },
  },
];

export type SkillGroup = { label: string; items: string[] };

export const skillsTitle: Record<ProfileId, string> = {
  engineering: "What I work with.",
  executive: "What I bring.",
};

export const skills: Record<ProfileId, SkillGroup[]> = {
  engineering: [
    {
      label: "AI and evaluation",
      items: [
        "AI agents",
        "Retrieval-augmented generation (RAG)",
        "Vector search",
        "MCP",
        "OpenAI APIs",
        "Azure AI Foundry",
        "Claude Code",
        "Codex",
        "Cursor",
        "Evaluation datasets",
        "Confidence thresholds",
      ],
    },
    {
      label: "Engineering",
      items: [
        "Python",
        "C#",
        ".NET",
        "TypeScript",
        "React",
        "Postgres",
        "SQL Server",
        "RabbitMQ",
        "Event-driven microservices",
      ],
    },
    {
      label: "Cloud and delivery",
      items: [
        "Azure Functions",
        "Microsoft Graph",
        "Entra ID",
        "Cloudflare Workers",
        "Clerk",
        "Stripe Connect",
        "Azure DevOps",
        "CI/CD",
        "Vitest",
        "Playwright",
      ],
    },
  ],
  executive: [
    {
      label: "Leadership",
      items: [
        "P&L management",
        "Budgeting",
        "Recruitment",
        "Executive relationships",
        "Acquisition integration",
      ],
    },
    {
      label: "Product and strategy",
      items: [
        "Product priorities",
        "Market entry",
        "AI investment decisions",
        "Adoption planning",
      ],
    },
    {
      label: "Technology",
      items: [
        "Software architecture",
        "AI agents",
        "Retrieval-augmented generation",
        "Python",
        "C#/.NET",
        "Azure",
        "AWS",
      ],
    },
  ],
};

/**
 * A job. `summary` holds one line per profile; a role with no line for a profile
 * still shows there unless `only` limits it to one profile.
 */
export type Role = {
  id: string;
  title: string;
  org?: string;
  period: string;
  place?: string;
  only?: ProfileId;
  summary: Partial<Record<ProfileId, string>>;
};

export const careerTitle = "Where I have worked.";

export const roles: Role[] = [
  {
    id: "art-marketplace",
    title: "Advisor to the CEO and Technical Lead",
    period: "Oct 2026 – present",
    place: "Auckland",
    summary: {
      engineering:
        "B2C art marketplace startup. Built the whole marketplace as sole developer in less than two months, and advise the CEO on strategy and product direction.",
      executive:
        "B2C art marketplace startup. Advise the CEO on strategy across marketing, finance, customer support and operations, and lead development and management of the platform and product.",
    },
  },
  {
    id: "ai-new-zealand",
    title: "Independent Contractor",
    org: "AI New Zealand",
    period: "Sep 2026 – present",
    place: "Auckland",
    summary: {
      engineering:
        "Technical lead for the accounts payable AI agent, from mapping the finance process through to trials.",
      executive:
        "Led delivery of an AI inbox agent for a New Zealand food exporter processing about 20,000 supplier invoices a year.",
    },
  },
  {
    id: "yes-energy",
    title: "Distinguished Engineer",
    org: "Yes Energy",
    period: "May 2024 – Aug 2026",
    place: "Auckland / Remote",
    summary: {
      engineering:
        "Built forecasting microservices, a historical forecast migration tool and Azure DevOps deployment pipelines. Led AI adoption across forecasting engineering teams.",
      executive:
        "Achieved 100% adoption of AI-assisted development across forecasting engineering teams. Enabled analysts to set up forecasts in about 10 minutes instead of several hours.",
    },
  },
  {
    id: "tesla-md",
    title: "Managing Director",
    org: "TESLA Asia Pacific",
    period: "Mar 2021 – May 2024",
    place: "Auckland",
    summary: {
      engineering:
        "Led a team of 10 and managed the regional P&L. Continued writing production code while managing the business.",
      executive:
        "Ran the regional business and its P&L. Across both director roles, grew annual recurring revenue from zero to approximately NZ$1.6 million. Won a seven-figure, five-year contract with Transpower.",
    },
  },
  {
    id: "tesla-rd",
    title: "Regional Director",
    org: "TESLA Asia Pacific",
    period: "Dec 2010 – Mar 2021",
    place: "Auckland",
    summary: {
      engineering:
        "Established the Asia-Pacific operation and grew recurring revenue by about 40% a year over 10 years. Primary developer of TESLAWeb2, the web forecasting platform used by customers worldwide, from 2010 to 2023.",
      executive:
        "Established the Asia-Pacific operation and grew recurring revenue by about 40% a year over 10 years. Won system operators, generators, retailers and traders in New Zealand and Australia as clients.",
    },
  },
  {
    id: "tesla-europe",
    title: "Technical Manager",
    org: "TESLA Europe Limited",
    period: "Jul 2002 – Nov 2010",
    place: "London",
    summary: {
      engineering:
        "Designed, developed and supported commercial electricity and gas forecasting applications in C++, C#, .NET and SQL Server.",
      executive:
        "Led development of electricity and gas forecasting software for a business whose clients served over 85% of the electricity market in England, Wales and Scotland.",
    },
  },
  {
    id: "earlier",
    title: "Software Developer, Software Engineer and InstallShield Contractor",
    period: "1997 – 2002",
    summary: {},
  },
];

export function rolesFor(profile: ProfileId): Role[] {
  return roles.filter((role) => !role.only || role.only === profile);
}

export const executive = {
  milestonesContext: "TESLA Asia Pacific, 2010 – 2024",
  milestonesTitle: "Building the business.",
  milestones: [
    {
      title: "2010. Established the Asia-Pacific operation in New Zealand.",
      text: "Won system operators, generators, retailers and traders in New Zealand and Australia as forecasting clients, and grew recurring revenue by about 40% a year. Built the local team from scratch, with no resignations over the decade.",
    },
    {
      title: "Launched electricity demand forecasting in Japan.",
      text: "Worked with the Business Development Director to launch the service.",
    },
    {
      title: "2021. Became Managing Director.",
      text: "Ran the regional business across engineering, forecasting, sales and customer delivery. Set budgets, recruitment plans and sales targets in line with global priorities.",
    },
    {
      title: "Won a seven-figure, five-year contract with Transpower.",
      text: "Supplying demand forecasts for the national electricity market.",
    },
    {
      title: "2024. Yes Energy acquired the business.",
      text: "By then the business had 41 clients across six countries and approximately NZ$1.6 million in annual recurring revenue. Transferred finance, payroll, contracts, HR and banking to Yes Energy within six months.",
    },
  ],
  leadershipTitle: "How I lead.",
  leadership: [
    {
      title: "I own the numbers.",
      text: "Managed the regional P&L and approved six-figure budgets. Reported to the President of TESLA Forecasting.",
    },
    {
      title: "I help set the strategy.",
      text: "Developed regional strategy with the Business Development Director and presented it jointly at annual executive meetings in the US and UK.",
    },
    {
      title: "I decide what gets built after listening.",
      text: "Decided which software features to build after consulting customers, internal teams and leaders in other offices.",
    },
    {
      title: "I keep good people.",
      text: "Built a multidisciplinary team of 10 and retained every team member over a decade.",
    },
  ],
  aiTitle: "AI advice backed by delivery.",
  aiPanels: [
    {
      context: "Yes Energy · 2024 – 2026",
      title: "Adoption that reached every engineer.",
      text: "Achieved 100% adoption of AI-assisted development across forecasting engineering teams in Asia-Pacific and the US through workshops, coaching and practical guidance.",
    },
    {
      context: "Independent work · 2026 – present",
      title: "Product and commercial leadership.",
      text: "Advise the CEO of a startup building an AI-enabled art marketplace, and lead its platform and product. As an independent contractor with AI New Zealand, led delivery of an AI inbox agent for a food exporter processing about 20,000 supplier invoices a year.",
    },
  ],
  techNote: {
    label: "Still close to the technology",
    text: "Primary developer of TESLAWeb2, the forecasting platform used by customers worldwide, across both director roles from 2010 to 2023.",
  },
};

export const builtTitle = "How this site is built.";

export const built = [
  {
    title: "Prerendered React Router and TypeScript.",
    text: "Every page is built to plain HTML first, so it loads fast and reads without JavaScript.",
  },
  {
    title: "Checked on every change.",
    text: "Automated tests, accessibility checks and a page-size budget run in CI on every push.",
  },
  {
    title: "One content file.",
    text: "Each fact is written once and tagged for the profile it belongs to. The code is public on GitHub.",
  },
];

export const contact = {
  question: "Want to talk about a role?",
  text: "Email is the quickest way to reach me. I am based in Auckland.",
};
