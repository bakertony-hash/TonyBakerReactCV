// Plain-text copies of the site for AI assistants and other tools that read
// Markdown more reliably than HTML. Built from the same content as the pages,
// so they cannot drift. Served at /llms.txt, /engineering.md and /executive.md.
import {
  caseStudies,
  caseStudiesTitle,
  careerTitle,
  executive,
  facts,
  person,
  profileList,
  profiles,
  rolesFor,
  site,
  skills,
  type ProfileId,
} from "./content/cv";

const abs = (path: string) => `${site.url}${path}`;

/** Section titles carry a house-style full stop that reads oddly as a Markdown heading. */
const heading = (title: string) => title.replace(/\.$/, "");

const contactLines = [
  `- Email: ${person.email}`,
  `- Phone: ${person.phone}`,
  `- LinkedIn: https://${person.linkedin}`,
  `- Location: ${person.location}`,
];

/** The site index, in the llms.txt format: a title, a summary and links to the Markdown copies. */
export function llmsTxt(): string {
  return [
    `# ${person.name}`,
    "",
    `> ${person.description}`,
    "",
    `This is ${person.name}'s CV site. It has two profiles for two kinds of role. Each profile has a web page, a Markdown copy and a PDF CV.`,
    "",
    "## Profiles",
    "",
    ...profileList.map(
      (profile) =>
        `- [${profile.name} profile](${abs(`${profile.path}.md`)}): ${heading(profile.headline)}. ${profile.door.summary}`,
    ),
    "",
    "## CVs",
    "",
    ...profileList.map(
      (profile) => `- [${profile.cv.label} (PDF, ${profile.cv.pages} pages)](${abs(profile.cv.file)})`,
    ),
    "",
    "## Contact",
    "",
    ...contactLines,
    "",
  ].join("\n");
}

function engineeringSections(): string[] {
  return [
    `## ${heading(caseStudiesTitle)}`,
    "",
    ...caseStudies.flatMap((study) => [
      `### ${heading(study.title)}`,
      "",
      study.eyebrow,
      "",
      `Technologies: ${study.tags.join(", ")}.`,
      "",
      ...study.sections.map((section) => `- **${section.label}.** ${section.text}`),
      `- **${study.outcome.label}.** ${study.outcome.text}`,
      "",
    ]),
  ];
}

function executiveSections(): string[] {
  return [
    `## ${heading(executive.milestonesTitle)}`,
    "",
    executive.milestonesEyebrow,
    "",
    ...executive.milestones.map((milestone, index) => `${index + 1}. **${milestone.title}** ${milestone.text}`),
    "",
    `## ${heading(executive.leadershipTitle)}`,
    "",
    ...executive.leadership.map((item) => `- **${item.title}** ${item.text}`),
    "",
    `## ${heading(executive.aiTitle)}`,
    "",
    ...executive.aiPanels.map((panel) => `- **${panel.title}** (${panel.eyebrow}) ${panel.text}`),
    `- **${executive.techNote.label}.** ${executive.techNote.text}`,
    "",
  ];
}

/** One profile as a Markdown document, in the same order as its web page. */
export function profileMarkdown(id: ProfileId): string {
  const profile = profiles[id];
  const other = profileList.find((candidate) => candidate.id !== id)!;

  return [
    `# ${person.name}: ${heading(profile.headline)}`,
    "",
    `> ${person.description}`,
    "",
    `- Web page: ${abs(profile.path)}`,
    `- ${profile.cv.label} (PDF): ${abs(profile.cv.file)}`,
    `- Other profile: [${other.name}](${abs(`${other.path}.md`)})`,
    "",
    "## In Tony's words",
    "",
    profile.intro,
    "",
    "## Key figures",
    "",
    ...profile.stats.facts.map((factId) => `- **${facts[factId].value}** ${facts[factId].label}`),
    "",
    profile.stats.source,
    "",
    ...(id === "engineering" ? engineeringSections() : executiveSections()),
    "## Skills",
    "",
    ...skills[id].map((group) => `- **${group.label}:** ${group.items.join(", ")}`),
    "",
    `## ${heading(careerTitle)}`,
    "",
    ...rolesFor(id).map((role) => {
      const where = [role.org, role.place].filter(Boolean).join(", ");
      const summary = role.summary[id];
      return `- **${role.title}**${where ? `, ${where}` : ""} (${role.period})${summary ? `. ${summary}` : ""}`;
    }),
    "",
    "## Education",
    "",
    person.education,
    "",
    "## Contact",
    "",
    ...contactLines,
    "",
  ].join("\n");
}
