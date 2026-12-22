import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRoutesStub, Outlet } from "react-router";
import { SiteShell } from "../app/components/SiteShell";
import { themeScript } from "../app/components/ThemeSwitch";
import {
  caseStudies,
  executive,
  home,
  person,
  profileList,
  profiles,
} from "../app/content/cv";
import Engineering from "../app/routes/engineering";
import Executive from "../app/routes/executive";
import Home from "../app/routes/home";
import NotFoundRoute from "../app/routes/not-found";

function Shell() {
  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}

function renderSite(path: string) {
  const Site = createRoutesStub([
    {
      path: "/",
      Component: Shell,
      children: [
        { index: true, Component: Home },
        { path: "engineering", Component: Engineering },
        { path: "executive", Component: Executive },
        { path: "*", Component: NotFoundRoute },
      ],
    },
  ]);
  return render(<Site initialEntries={[path]} />);
}

function cvLinks(file: string) {
  return screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href") === file);
}

describe("landing page", () => {
  it("says who Tony is and opens on the AI Engineering tab", () => {
    renderSite("/");

    expect(screen.getByRole("heading", { level: 1, name: home.headline })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "AI Engineering" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Executive" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  });

  it.each(profileList)("shows the $name profile and its CV when its tab is chosen", async (profile) => {
    const user = userEvent.setup();
    renderSite("/");

    await user.click(screen.getByRole("tab", { name: profile.name }));

    const panel = within(screen.getByRole("tabpanel", { name: profile.name }));
    expect(panel.getByRole("heading", { name: profile.headline })).toBeInTheDocument();
    for (const line of profile.door.proof) expect(panel.getByText(line)).toBeInTheDocument();
    expect(panel.getByRole("link", { name: profile.door.action })).toHaveAttribute(
      "href",
      profile.path,
    );
    const download = panel.getByRole("link", { name: `${profile.cv.label} (PDF)` });
    expect(download).toHaveAttribute("href", profile.cv.file);
    expect(download).toHaveAttribute("download");
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    renderSite("/");

    await user.click(screen.getByRole("tab", { name: "AI Engineering" }));
    await user.keyboard("{ArrowRight}");

    const executiveTab = screen.getByRole("tab", { name: "Executive" });
    expect(executiveTab).toHaveAttribute("aria-selected", "true");
    expect(executiveTab).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "Executive" })).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "AI Engineering" })).toHaveFocus();
  });

  it("hides the unselected panel once the site stylesheet is applied", () => {
    const style = document.createElement("style");
    style.textContent = readFileSync("app/styles.css", "utf8");
    document.head.append(style);
    try {
      const { container } = renderSite("/");
      const display = (id: string) =>
        getComputedStyle(container.querySelector(`#panel-${id}`)!).display;

      expect(display("engineering")).toBe("grid");
      expect(display("executive")).toBe("none");
    } finally {
      style.remove();
    }
  });

  it("does not show a CV button in the header until a profile is chosen", () => {
    renderSite("/");

    const header = within(screen.getByRole("banner"));
    expect(header.queryByRole("link", { name: /^Download/ })).not.toBeInTheDocument();
  });
});

describe.each(profileList)("$name profile", (profile) => {
  const other = profileList.find((candidate) => candidate.id !== profile.id)!;

  it("leads with the headline and marks the profile as current", () => {
    renderSite(profile.path);

    expect(screen.getByRole("heading", { level: 1, name: profile.headline })).toBeInTheDocument();
    const switcher = within(screen.getByRole("navigation", { name: "Profiles" }));
    expect(switcher.getByRole("link", { name: profile.name })).toHaveAttribute("aria-current", "page");
    expect(switcher.getByRole("link", { name: other.name })).not.toHaveAttribute("aria-current");
  });

  it("offers its own CV from the header, the hero and the CV card", () => {
    renderSite(profile.path);

    const header = within(screen.getByRole("banner"));
    expect(
      header.getByRole("link", { name: `Download ${profile.cv.label} (PDF)` }),
    ).toHaveAttribute("href", profile.cv.file);

    const links = cvLinks(profile.cv.file);
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const link of links) expect(link).toHaveAttribute("download");
  });

  it("keeps the other profile and its CV one click away", () => {
    renderSite(profile.path);

    expect(screen.getByRole("link", { name: profile.otherProfilePrompt })).toHaveAttribute(
      "href",
      other.path,
    );
    expect(cvLinks(other.cv.file).length).toBeGreaterThanOrEqual(1);
  });
});

describe("profile content", () => {
  it("shows every case study on the engineering profile", () => {
    renderSite("/engineering");

    for (const study of caseStudies) {
      const article = screen.getByRole("article", { name: study.title });
      expect(within(article).getByText(study.outcome.text)).toBeInTheDocument();
    }
  });

  it("counts up quantities, but not values such as \"7 figures\" and \"<1 min\"", () => {
    const still = ["/engineering", "/executive"].flatMap((path) => {
      const { container, unmount } = renderSite(path);
      const values = [...container.querySelectorAll(".stat-num:not([data-count])")].map(
        (figure) => figure.textContent,
      );
      unmount();
      return values;
    });
    expect(still).toEqual(["<1 min", "7 figures"]);
  });

  it("shows the business milestones in order on the executive profile", () => {
    renderSite("/executive");

    const section = screen.getByRole("region", { name: executive.milestonesTitle });
    const titles = within(section)
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(executive.milestones.map((milestone) => milestone.title));
  });

  it("shows the startup advisory as its own role, apart from AI New Zealand, with no CTO title", () => {
    const career = () => within(screen.getByRole("region", { name: "Where I have worked." }));
    for (const path of ["/engineering", "/executive"]) {
      const { unmount } = renderSite(path);
      expect(
        career().getByRole("heading", { name: "Advisor to the CEO and Technical Lead" }),
      ).toBeInTheDocument();
      expect(career().getByRole("heading", { name: "Independent Contractor" })).toBeInTheDocument();
      expect(career().queryByText(/AI New Zealand.*startup|startup.*AI New Zealand/)).not.toBeInTheDocument();
      expect(career().queryByRole("heading", { name: /CTO/ })).not.toBeInTheDocument();
      expect(career().getByRole("heading", { name: "Managing Director" })).toBeInTheDocument();
      unmount();
    }
  });
});

describe("navigation and contact", () => {
  it("switches profile from the header and swaps the CV button", async () => {
    const user = userEvent.setup();
    renderSite("/engineering");

    await user.click(
      within(screen.getByRole("navigation", { name: "Profiles" })).getByRole("link", {
        name: "Executive",
      }),
    );

    expect(
      await screen.findByRole("heading", { level: 1, name: profiles.executive.headline }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("banner")).getByRole("link", { name: "Download Executive CV (PDF)" }),
    ).toHaveAttribute("href", profiles.executive.cv.file);
  });

  it.each(["/", "/engineering", "/executive"])("links to email and LinkedIn from the header on %s", (path) => {
    renderSite(path);

    const header = within(screen.getByRole("banner"));
    expect(header.getByRole("link", { name: "Email" })).toHaveAttribute("href", `mailto:${person.email}`);
    expect(header.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      `https://${person.linkedin}`,
    );
  });

  it.each(["/", "/engineering", "/executive"])("says who Tony is in the third person in the footer on %s", (path) => {
    renderSite(path);

    expect(within(screen.getByRole("contentinfo")).getByText(person.description)).toBeInTheDocument();
  });

  it.each(["/", "/engineering", "/executive"])("gives contact details on %s", (path) => {
    renderSite(path);

    const panel = within(screen.getByRole("region", { name: "Want to talk about a role?" }));
    expect(panel.getByRole("link", { name: person.email })).toHaveAttribute(
      "href",
      `mailto:${person.email}`,
    );
    expect(panel.getByRole("link", { name: person.phone })).toHaveAttribute("href", "tel:+64201111721");
    expect(panel.getByRole("link", { name: person.linkedin })).toHaveAttribute(
      "href",
      `https://${person.linkedin}`,
    );
  });

  it("follows the device theme until a visitor picks one, and remembers the choice", async () => {
    const user = userEvent.setup();
    const root = document.documentElement;
    renderSite("/");

    const switcher = within(screen.getByRole("group", { name: "Theme" }));
    expect(switcher.getByRole("radio", { name: "System" })).toBeChecked();
    expect(root.dataset.theme).toBeUndefined();

    await user.click(switcher.getByRole("radio", { name: "Dark" }));
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");

    await user.click(switcher.getByRole("radio", { name: "System" }));
    expect(root.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("theme")).toBeNull();
  });

  it("applies a saved theme before the page paints", () => {
    const root = document.documentElement;
    localStorage.setItem("theme", "light");
    try {
      new Function(themeScript)();
      expect(root.dataset.theme).toBe("light");

      delete root.dataset.theme;
      localStorage.setItem("theme", "not-a-theme");
      new Function(themeScript)();
      expect(root.dataset.theme).toBeUndefined();
    } finally {
      localStorage.removeItem("theme");
      delete root.dataset.theme;
    }
  });

  it("offers a way back from an unknown address", () => {
    renderSite("/no-such-page");

    expect(screen.getByRole("heading", { level: 1, name: "Page not found." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Home/ })).toHaveAttribute("href", "/");
  });
});

describe("accessibility", () => {
  // jsdom cannot measure colour contrast, so that rule is checked by hand against the design tokens.
  it.each(["/", "/engineering", "/executive", "/no-such-page"])(
    "has no axe violations on %s",
    async (path) => {
      const { container } = renderSite(path);

      const results = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });

      expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
    },
  );
});
