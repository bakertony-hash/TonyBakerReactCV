import { useLayoutEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { contact, person, profileList, site } from "../content/cv";
import { ArrowIcon, CvLink, LinkedInIcon, MailIcon, PhoneIcon } from "./parts";
import { ThemeSwitch } from "./ThemeSwitch";

export function SiteShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const current = profileList.find((profile) => pathname.startsWith(profile.path));
  const phoneHref = `tel:${person.phone.replace(/\s/g, "")}`;
  const linkedinHref = `https://${person.linkedin}`;

  // The stylesheet scrolls smoothly, which suits links within a page. A new page should open where it
  // belongs at once, as a full load does, rather than glide there from the last page's position.
  // React Router scrolls in the same commit, so the setting is only needed until that has finished.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    // Reading the style applies it. Chrome skips that step when it scrolls to the top.
    void getComputedStyle(root).scrollBehavior;
    queueMicrotask(() => root.style.removeProperty("scroll-behavior"));
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-head">
        <div className="wrap">
          {/* The bar is one row on wide screens. On phones it is the row that stays at the top, and the profile buttons below it scroll away. */}
          <div className="head-bar">
            <Link className="brand" to="/">
              <span className="mark" aria-hidden="true">
                {person.monogram}
              </span>
              <span className="brand-name">{person.name}</span>
            </Link>
            <div className="head-links">
              <a className="head-link" href={`mailto:${person.email}`}>
                <MailIcon />
                <span>Email</span>
              </a>
              <a className="head-link" href={linkedinHref} rel="noreferrer">
                <LinkedInIcon />
                <span>LinkedIn</span>
              </a>
            </div>
            {current ? (
              <CvLink
                className="btn head-cv"
                cv={current.cv}
                label={`Download ${current.cv.label} (PDF)`}
              >
                <span className="long">{current.cv.label} (PDF)</span>
                <span className="short">CV</span>
              </CvLink>
            ) : null}
          </div>
          <nav className="switch" aria-label="Profiles">
            {profileList.map((profile) => (
              <NavLink key={profile.id} to={profile.path}>
                {profile.name}
                <ArrowIcon />
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main">{children}</main>

      <section className="wrap" aria-labelledby="contact-title">
        <div className="cta">
          <div>
            <h2 id="contact-title" className="cta-q">
              {contact.question}
            </h2>
            <p>{contact.text}</p>
          </div>
          <ul className="cta-contact">
            <li>
              <a href={`mailto:${person.email}`}>
                <MailIcon />
                {person.email}
              </a>
            </li>
            <li>
              <a href={phoneHref}>
                <PhoneIcon />
                {person.phone}
              </a>
            </li>
            <li>
              <a href={linkedinHref} rel="noreferrer">
                <LinkedInIcon />
                {person.linkedin}
              </a>
            </li>
          </ul>
        </div>
      </section>

      <footer className="site-foot">
        <div className="wrap">
          {/* Third person, so search engines and AI tools can quote who Tony is from the visible page. */}
          <p className="foot-about">{person.description}</p>
          <nav aria-label="Footer">
            {profileList.map((profile) => (
              <CvLink key={profile.id} cv={profile.cv} icon={false}>
                {profile.cv.label}
              </CvLink>
            ))}
            <Link to="/engineering#site">How this site is built</Link>
            <a href={site.repo} rel="noreferrer">
              GitHub
            </a>
          </nav>
          <ThemeSwitch />
        </div>
      </footer>
    </>
  );
}
