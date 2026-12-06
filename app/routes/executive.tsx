import { Link } from "react-router";
import { Career, ProfileHero, SectionHead, Skills, Stats } from "../components/parts";
import { executive, profiles } from "../content/cv";
import { pageMeta } from "../meta";

const profile = profiles.executive;

export function meta() {
  return pageMeta(profile.meta, profile.path, `${profile.path}.md`);
}

export default function Executive() {
  return (
    <>
      <ProfileHero profile={profile} />

      <section className="section" aria-label="Headline figures">
        <div className="wrap">
          <Stats group={profile.stats} label="Headline figures" />
        </div>
      </section>

      <section className="section" aria-labelledby="milestones-title">
        <div className="wrap">
          <SectionHead
            id="milestones-title"
            eyebrow={executive.milestonesEyebrow}
            title={executive.milestonesTitle}
          />
          <ol className="steps">
            {executive.milestones.map((milestone, index) => (
              <li key={milestone.title}>
                <span className="s-dot" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3>{milestone.title}</h3>
                  <p>{milestone.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="leadership-title">
        <div className="wrap">
          <SectionHead id="leadership-title" eyebrow="Leadership" title={executive.leadershipTitle} />
          <ol className="findings">
            {executive.leadership.map((item, index) => (
              <li key={item.title}>
                <span className="f-num" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="ai-title">
        <div className="wrap">
          <SectionHead id="ai-title" eyebrow="AI strategy and adoption" title={executive.aiTitle} />
          <div className="cols">
            {executive.aiPanels.map((panel) => (
              <article key={panel.title} className="panel">
                <p className="eyebrow">{panel.eyebrow}</p>
                <h3>{panel.title}</h3>
                <p>{panel.text}</p>
              </article>
            ))}
          </div>
          <div className="callout">
            <h4>{executive.techNote.label}</h4>
            <p>
              {executive.techNote.text}{" "}
              <Link to={profiles.engineering.path}>See the AI Engineering profile</Link>.
            </p>
          </div>
        </div>
      </section>

      <Skills profile="executive" />
      <Career profile="executive" />
    </>
  );
}
