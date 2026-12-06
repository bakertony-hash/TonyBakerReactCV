import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  careerTitle,
  facts,
  person,
  profiles,
  rolesFor,
  skills,
  skillsTitle,
  type Profile,
  type ProfileId,
  type StatGroup,
} from "../content/cv";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-06" to "December 2026". Fixed month names keep the prerendered and hydrated text identical. */
export function monthYear(isoDate: string): string {
  const [year, month] = isoDate.split("-");
  return `${months[Number(month) - 1]} ${year}`;
}

export function cvDetails(cv: Profile["cv"]): string {
  return `PDF, ${cv.pages} pages, ${Math.round(cv.bytes / 1024)} KB. Updated ${monthYear(cv.updated)}.`;
}

function Glyph({ children, strokeWidth = 2.4 }: { children: ReactNode; strokeWidth?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <Glyph>
      <path d="M12 4v11" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </Glyph>
  );
}

export function ArrowIcon() {
  return (
    <Glyph>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Glyph>
  );
}

export function MailIcon() {
  return (
    <Glyph strokeWidth={2}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3 7.5 9 6 9-6" />
    </Glyph>
  );
}

export function PhoneIcon() {
  return (
    <Glyph strokeWidth={2}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 18h2" />
    </Glyph>
  );
}

export function LinkedInIcon() {
  return (
    <Glyph strokeWidth={2}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
      <path d="M7.5 10.5V17" />
      <path d="M7.5 7.2v.1" />
      <path d="M11.5 17v-6.5" />
      <path d="M11.5 13.5a2.5 2.5 0 0 1 5 0V17" />
    </Glyph>
  );
}

export function CvLink({
  cv,
  className,
  icon = true,
  label,
  children,
}: {
  cv: Profile["cv"];
  className?: string;
  icon?: boolean;
  /** Accessible name, for links whose visible text changes with screen width. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <a className={className} href={cv.file} download aria-label={label}>
      {icon ? <DownloadIcon /> : null}
      {children}
    </a>
  );
}

export function SectionHead({
  id,
  eyebrow,
  title,
  text,
}: {
  id: string;
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

export function Stats({ group, label }: { group: StatGroup; label: string }) {
  return (
    <>
      <dl className="stats" aria-label={label}>
        {group.facts.map((id) => (
          <div key={id} className="stat">
            <dt className="stat-label">{facts[id].label}</dt>
            <dd className="stat-num">{facts[id].value}</dd>
          </div>
        ))}
      </dl>
      <p className="source">{group.source}</p>
    </>
  );
}

export function ProfileHero({ profile }: { profile: Profile }) {
  const other = profile.id === "engineering" ? profiles.executive : profiles.engineering;
  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="wrap">
        <div>
          <p className="eyebrow">{profile.name} profile</p>
          <h1 id="page-title">{profile.headline}</h1>
          <p className="sub">{profile.intro}</p>
          <div className="actions">
            <CvLink className="btn btn--lime" cv={profile.cv}>
              Download {profile.cv.label}
            </CvLink>
            <a className="btn btn--onforest" href={`mailto:${person.email}`}>
              Email Tony
            </a>
          </div>
        </div>
        <aside className="cv-card" aria-label={profile.cv.label}>
          <span className="dot" aria-hidden="true" />
          <p className="eyebrow">Curriculum vitae</p>
          <h2>{profile.cv.label}.</h2>
          <p>{cvDetails(profile.cv)}</p>
          <CvLink className="btn" cv={profile.cv}>
            Download PDF
          </CvLink>
          <Link className="alt" to={other.path}>
            {profile.otherProfilePrompt}
          </Link>
        </aside>
      </div>
    </section>
  );
}

export function Skills({ profile }: { profile: ProfileId }) {
  return (
    <section className="section" aria-labelledby="skills-title">
      <div className="wrap">
        <SectionHead
          id="skills-title"
          eyebrow={profile === "engineering" ? "Technical skills" : "Core skills"}
          title={skillsTitle[profile]}
        />
        <div className="skills">
          {skills[profile].map((group) => (
            <div key={group.label} className="skill-row">
              <h3>{group.label}</h3>
              <ul className="chips" aria-label={group.label}>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Career({ profile }: { profile: ProfileId }) {
  return (
    <section className="section" aria-labelledby="career-title">
      <div className="wrap">
        <SectionHead id="career-title" eyebrow="Career" title={careerTitle} />
        <ol className="career">
          {rolesFor(profile).map((role) => (
            <li key={role.id} className="career-row">
              <p className="when">
                {role.period}
                {role.place ? (
                  <>
                    <br />
                    {role.place}
                  </>
                ) : null}
              </p>
              <div>
                <h3>{role.title}</h3>
                {role.org ? <p className="org">{role.org}</p> : null}
                {role.summary[profile] ? <p>{role.summary[profile]}</p> : null}
              </div>
            </li>
          ))}
        </ol>
        <p className="edu">{person.education}</p>
      </div>
    </section>
  );
}
