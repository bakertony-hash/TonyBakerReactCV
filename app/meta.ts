import type { MetaDescriptor } from "react-router";
import { site } from "./content/cv";
import { structuredData } from "./structured-data";

type PageMeta = { title: string; description: string; image: string };

/**
 * Title, description, canonical link, link-preview tags and structured data for one page.
 * `markdown` names the page's plain-text copy, when it has one.
 */
export function pageMeta(meta: PageMeta, path: string, markdown?: string): MetaDescriptor[] {
  const url = `${site.url}${path === "/" ? "" : path}`;
  const image = `${site.url}${meta.image}`;
  return [
    { title: meta.title },
    { name: "description", content: meta.description },
    { tagName: "link", rel: "canonical", href: url },
    ...(markdown
      ? [{ tagName: "link", rel: "alternate", type: "text/markdown", href: markdown }]
      : []),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Tony Baker" },
    { property: "og:title", content: meta.title },
    { property: "og:description", content: meta.description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: meta.title },
    { name: "twitter:description", content: meta.description },
    { name: "twitter:image", content: image },
    { "script:ld+json": structuredData({ url, title: meta.title, description: meta.description }) },
  ];
}
