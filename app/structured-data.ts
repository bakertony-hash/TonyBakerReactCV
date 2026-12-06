// schema.org data for search engines and AI tools, built from the content file.
// Every page carries the same Person record, so each page states which Tony Baker it is about.
import { person, profileList, roles, site, skills } from "./content/cv";

const personId = `${site.url}/#person`;

const unique = (values: string[]) => [...new Set(values)];
const isCurrent = (period: string) => period.endsWith("present");
const organisation = (name: string) => ({ "@type": "Organization", name });

function personRecord() {
  const employers = roles.filter((role) => role.org);
  return {
    "@type": "Person",
    "@id": personId,
    name: person.name,
    description: person.description,
    url: site.url,
    image: `${site.url}${person.photo}`,
    email: `mailto:${person.email}`,
    jobTitle: person.occupations[0],
    hasOccupation: person.occupations.map((name) => ({ "@type": "Occupation", name })),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Auckland",
      addressCountry: "NZ",
    },
    worksFor: unique(
      employers.filter((role) => isCurrent(role.period)).map((role) => role.org!),
    ).map(organisation),
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "University of Waikato" },
      ...unique(
        employers.filter((role) => !isCurrent(role.period)).map((role) => role.org!),
      ).map(organisation),
    ],
    knowsAbout: unique(
      profileList.flatMap((profile) => skills[profile.id].flatMap((group) => group.items)),
    ),
    sameAs: [`https://${person.linkedin}`, `https://${person.github}`],
  };
}

/** The JSON-LD graph for one page: the page itself and the person it is about. */
export function structuredData(page: { url: string; title: string; description: string }) {
  const latestCv = profileList.map((profile) => profile.cv.updated).sort().at(-1);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${page.url}#page`,
        url: page.url,
        name: page.title,
        description: page.description,
        inLanguage: "en-NZ",
        dateModified: latestCv,
        isPartOf: { "@type": "WebSite", "@id": `${site.url}/#site`, url: site.url, name: person.name },
        mainEntity: { "@id": personId },
      },
      personRecord(),
    ],
  };
}
