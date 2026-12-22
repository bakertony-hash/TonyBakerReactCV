import { Career, ProfileHero, SectionHead, Skills, Stats } from "../components/parts";
import {
  built,
  builtTitle,
  caseStudies,
  caseStudiesTitle,
  profiles,
  site,
  type CaseStudy,
  type FlowStep,
} from "../content/cv";
import { pageMeta } from "../meta";

const profile = profiles.engineering;

export function meta() {
  return pageMeta(profile.meta, profile.path, `${profile.path}.md`);
}

function FlowBox({ step }: { step: FlowStep }) {
  return (
    <div className={step.emphasis ? `flow-box flow-box--${step.emphasis}` : "flow-box"}>
      <strong>{step.title}</strong>
      <span>{step.detail}</span>
    </div>
  );
}

function Flow({ flow }: { flow: NonNullable<CaseStudy["flow"]> }) {
  const steps = flow.steps.slice(0, -1);
  const outcome = flow.steps[flow.steps.length - 1];
  return (
    <figure className="flow">
      <ol className="flow-steps" aria-label={flow.label}>
        {steps.map((step) => (
          <li key={step.title} suppressHydrationWarning>
            <FlowBox step={step} />
          </li>
        ))}
        <li>
          <FlowBox step={outcome} />
          <span className="flow-or">or</span>
          <FlowBox step={flow.alternative} />
        </li>
      </ol>
      <figcaption className="flow-note">{flow.note}</figcaption>
    </figure>
  );
}

export default function Engineering() {
  return (
    <>
      <ProfileHero profile={profile} />

      <section className="section" aria-label="Headline figures">
        <div className="wrap">
          <Stats group={profile.stats} label="Headline figures" />
        </div>
      </section>

      <section className="section" aria-labelledby="work-title">
        <div className="wrap">
          <SectionHead id="work-title" title={caseStudiesTitle} />
          {caseStudies.map((study) => (
            <article key={study.id} className="case" aria-labelledby={`case-${study.id}`}>
              <h3 id={`case-${study.id}`}>{study.title}</h3>
              <p className="meta">{study.context}</p>
              <ul className="chips" aria-label="Technologies">
                {study.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              {study.flow ? <Flow flow={study.flow} /> : null}
              <div className="case-grid">
                {study.sections.map((section) => (
                  <div key={section.label}>
                    <h4>{section.label}</h4>
                    <p>{section.text}</p>
                  </div>
                ))}
              </div>
              <div className="callout">
                <h4>{study.outcome.label}</h4>
                <p>{study.outcome.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Skills profile="engineering" />
      <Career profile="engineering" />

      <section id="site" className="section" aria-labelledby="site-title">
        <div className="wrap">
          <SectionHead id="site-title" title={builtTitle} />
          <div className="built">
            {built.map((item) => (
              <div key={item.title} suppressHydrationWarning>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <p className="built-link">
            <a href={site.repo} rel="noreferrer">
              Read the source on GitHub
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
