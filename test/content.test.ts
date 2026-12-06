import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  builtTitle,
  careerTitle,
  caseStudies,
  caseStudiesTitle,
  executive,
  home,
  profileList,
  rolesFor,
  skillsTitle,
} from "../app/content/cv";

const publicDir = join(__dirname, "..", "public");

describe("CV downloads", () => {
  it.each(profileList)("$cv.label matches the PDF recorded by pnpm sync-cv", ({ cv }) => {
    const path = join(publicDir, cv.file);

    expect(existsSync(path), `${cv.file} is missing from public/`).toBe(true);
    expect(statSync(path).size, "PDF changed since the last pnpm sync-cv").toBe(cv.bytes);
    expect(cv.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("link previews", () => {
  it.each([home.meta, ...profileList.map((profile) => profile.meta)])(
    "$title has a preview image and a description that fits a search result",
    (meta) => {
      expect(existsSync(join(publicDir, meta.image))).toBe(true);
      expect(meta.description.length).toBeLessThanOrEqual(160);
    },
  );
});

describe("house style", () => {
  it("ends every title with a full stop", () => {
    const titles = [
      home.headline,
      home.doorsTitle,
      home.glanceTitle,
      caseStudiesTitle,
      careerTitle,
      builtTitle,
      executive.milestonesTitle,
      executive.leadershipTitle,
      executive.aiTitle,
      ...Object.values(skillsTitle),
      ...profileList.map((profile) => profile.headline),
      ...caseStudies.map((study) => study.title),
      ...executive.milestones.map((milestone) => milestone.title),
      ...executive.leadership.map((item) => item.title),
      ...executive.aiPanels.map((panel) => panel.title),
    ];

    expect(titles.filter((title) => !title.endsWith("."))).toEqual([]);
  });
});

describe("career", () => {
  it.each(profileList)("gives the $name profile a line for every dated job", ({ id }) => {
    const withoutSummary = rolesFor(id)
      .filter((role) => role.org && !role.summary[id])
      .map((role) => role.title);

    expect(withoutSummary).toEqual([]);
  });
});
