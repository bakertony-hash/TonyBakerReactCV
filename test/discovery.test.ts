import {
  caseStudies,
  executive,
  facts,
  person,
  profileList,
  profiles,
  rolesFor,
  site,
} from "../app/content/cv";
import { llmsTxt, profileMarkdown } from "../app/markdown";
import { structuredData } from "../app/structured-data";

type Node = Record<string, any>;

function graphFor(path: string): { page: Node; who: Node } {
  const data = structuredData({ url: `${site.url}${path}`, title: "Title", description: "Description" });
  const nodes = data["@graph"] as Node[];
  return {
    page: nodes.find((node) => node["@type"] === "ProfilePage")!,
    who: nodes.find((node) => node["@type"] === "Person")!,
  };
}

const names = (nodes: Node[]) => nodes.map((node) => node.name);

describe("structured data", () => {
  it("ties each page to the same person", () => {
    const engineering = graphFor("/engineering");
    const executivePage = graphFor("/executive");

    expect(engineering.page.url).toBe(`${site.url}/engineering`);
    expect(engineering.page.mainEntity["@id"]).toBe(engineering.who["@id"]);
    expect(executivePage.who).toEqual(engineering.who);
  });

  it("says which Tony Baker this is", () => {
    const { who } = graphFor("/");

    expect(who.name).toBe(person.name);
    expect(names(who.hasOccupation)).toEqual(["AI Engineer and Software Architect", "Managing Director"]);
    expect(names(who.worksFor)).toEqual(["AI New Zealand"]);
    expect(names(who.alumniOf)).toEqual([
      "University of Waikato",
      "Yes Energy",
      "TESLA Asia Pacific",
      "TESLA Europe Limited",
    ]);
    expect(who.sameAs).toEqual([
      "https://linkedin.com/in/tony-baker-nz",
      "https://github.com/bakertony-hash",
    ]);
    expect(who.knowsAbout).toEqual(expect.arrayContaining(["AI agents", "P&L management", "Python"]));
    expect(new Set(who.knowsAbout).size).toBe(who.knowsAbout.length);
  });
});

describe("llms.txt", () => {
  it("links to the Markdown copy and the PDF of each profile", () => {
    const text = llmsTxt();

    expect(text.startsWith(`# ${person.name}\n`)).toBe(true);
    for (const profile of profileList) {
      expect(text).toContain(`(${site.url}${profile.path}.md)`);
      expect(text).toContain(`(${site.url}${profile.cv.file})`);
    }
    expect(text).toContain(person.email);
  });
});

describe.each(profileList)("$name profile in Markdown", (profile) => {
  const markdown = profileMarkdown(profile.id);

  it("carries the headline figures and every job", () => {
    for (const id of profile.stats.facts) expect(markdown).toContain(facts[id].value);
    for (const role of rolesFor(profile.id)) {
      expect(markdown).toContain(`**${role.title}**`);
      expect(markdown).toContain(role.period);
    }
  });

  it("points to the web page, the PDF and the other profile", () => {
    const other = profileList.find((candidate) => candidate.id !== profile.id)!;

    expect(markdown).toContain(`${site.url}${profile.path}`);
    expect(markdown).toContain(`${site.url}${profile.cv.file}`);
    expect(markdown).toContain(`${site.url}${other.path}.md`);
  });
});

describe("profile detail in Markdown", () => {
  it("includes every case study result in the engineering copy", () => {
    const markdown = profileMarkdown("engineering");

    for (const study of caseStudies) expect(markdown).toContain(study.outcome.text);
  });

  it("includes every milestone in the executive copy", () => {
    const markdown = profileMarkdown("executive");

    for (const milestone of executive.milestones) expect(markdown).toContain(milestone.title);
    expect(markdown).toContain(profiles.executive.intro);
  });

  // The startup advisory is its own role, but the startup is not named and there is no CTO title.
  it("names neither the startup nor a CTO title in either profile", () => {
    for (const id of ["engineering", "executive"] as const) {
      const markdown = profileMarkdown(id);
      expect(markdown).not.toContain("Artami");
      expect(markdown).not.toContain("CTO");
    }
  });
});
