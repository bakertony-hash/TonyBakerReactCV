import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { ArrowIcon, CvLink, SectionHead, Stats } from "../components/parts";
import { home, person, profileList, type ProfileId } from "../content/cv";
import { pageMeta } from "../meta";

export function meta() {
  return pageMeta(home.meta, "/");
}

/**
 * The two profiles as tabs. Both panels are in the prerendered HTML and the
 * inactive one is hidden, so crawlers read both without running JavaScript.
 */
function ProfileTabs() {
  const [selected, setSelected] = useState<ProfileId>(profileList[0].id);
  const tabs = useRef(new Map<ProfileId, HTMLButtonElement>());

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = profileList.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = profileList[target].id;
    setSelected(next);
    tabs.current.get(next)?.focus();
  };

  return (
    <div className="tabs">
      <div className="tab-list" role="tablist" aria-labelledby="doors-title">
        {profileList.map((profile, index) => (
          <button
            key={profile.id}
            ref={(node) => {
              if (node) tabs.current.set(profile.id, node);
            }}
            type="button"
            role="tab"
            id={`tab-${profile.id}`}
            aria-selected={selected === profile.id}
            aria-controls={`panel-${profile.id}`}
            tabIndex={selected === profile.id ? 0 : -1}
            onClick={() => setSelected(profile.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {profile.name}
          </button>
        ))}
      </div>
      {profileList.map((profile) => (
        <div
          key={profile.id}
          className="tab-panel"
          role="tabpanel"
          id={`panel-${profile.id}`}
          aria-labelledby={`tab-${profile.id}`}
          hidden={selected !== profile.id}
        >
          <div>
            <h3>{profile.headline}</h3>
            <p>{profile.door.summary}</p>
            <div className="actions">
              <Link className="btn" to={profile.path} aria-label={`View profile: ${profile.name}`}>
                View profile <ArrowIcon />
              </Link>
              <CvLink className="btn btn--ghost" cv={profile.cv}>
                {profile.cv.label} (PDF)
              </CvLink>
            </div>
          </div>
          <ul className="proof">
            {profile.door.proof.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero hero--home" aria-labelledby="page-title">
        <div className="wrap">
          <div>
            <p className="eyebrow">{home.eyebrow}</p>
            <h1 id="page-title">{home.headline}</h1>
            <p className="sub">{home.intro}</p>
          </div>
          <div className="hero-art">
            <span className="dot" aria-hidden="true" />
            <img src={person.photo} alt={person.name} width="270" height="270" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="doors-title">
        <div className="wrap">
          <SectionHead id="doors-title" eyebrow="Two profiles" title={home.doorsTitle} />
          <ProfileTabs />
        </div>
      </section>

      <section className="section" aria-labelledby="summary-title">
        <div className="wrap">
          <SectionHead id="summary-title" eyebrow="Summary" title="The short version." />
          <Stats group={home.stats} label="Summary figures" />
        </div>
      </section>

      <section className="section" aria-labelledby="glance-title">
        <div className="wrap">
          <SectionHead id="glance-title" eyebrow="Career" title={home.glanceTitle} />
          <ol className="glance">
            {home.glance.map((step) => (
              <li key={step.years}>
                <p className="yrs">{step.years}</p>
                <p className="role">{step.role}</p>
                <p className="org">{step.org}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
