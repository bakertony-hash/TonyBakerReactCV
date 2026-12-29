// Checks the production build in build/client. Run after `pnpm build`.
//   1. Every page was prerendered to HTML with a heading, title and canonical link.
//   2. Every local file a page links to exists (CVs, images, scripts, styles).
//   3. Every page carries structured data that parses and names a person.
//   4. The plain-text copies for AI tools exist (llms.txt and the Markdown profiles),
//      and every sitemap entry has a date.
//   5. Every page carries a security policy that allows each of its inline scripts.
//   6. JavaScript and CSS stay inside the size budget.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const out = "build/client";
const pages = {
  "index.html": [],
  "engineering/index.html": ["/Tony-Baker-CV-AI-Engineering.pdf"],
  "executive/index.html": ["/Tony-Baker-CV-Executive.pdf"],
  "404.html": [],
};
// Gzipped kilobytes. Raise a budget only with a reason.
const budgetKb = { js: 135, css: 12 };
const textCopies = ["llms.txt", "engineering.md", "executive.md"];

const failures = [];
const fail = (message) => failures.push(message);

for (const [page, requiredLinks] of Object.entries(pages)) {
  const path = join(out, page);
  if (!existsSync(path)) {
    fail(`${page}: not prerendered`);
    continue;
  }
  const html = readFileSync(path, "utf8");
  if (!/<h1[\s>]/.test(html)) fail(`${page}: no <h1> in the HTML`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${page}: no <title>`);
  if (page !== "404.html" && !html.includes('rel="canonical"')) fail(`${page}: no canonical link`);
  for (const link of requiredLinks) {
    if (!html.includes(`href="${link}"`)) fail(`${page}: no link to ${link}`);
  }
  if (page !== "404.html") {
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    try {
      const graph = JSON.parse(json ?? "")["@graph"];
      if (!graph.some((node) => node["@type"] === "Person" && node.name)) {
        fail(`${page}: structured data has no named Person`);
      }
    } catch {
      fail(`${page}: structured data is missing or is not valid JSON`);
    }
  }
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1] ?? "";
  if (!policy.includes("script-src 'self'")) fail(`${page}: no security policy`);
  for (const [, attributes, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=|ld\+json/.test(attributes)) continue;
    const hash = createHash("sha256").update(code).digest("base64");
    if (!policy.includes(`'sha256-${hash}'`)) fail(`${page}: the security policy blocks an inline script`);
  }
  const local = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((match) => match[1]);
  for (const url of new Set(local)) {
    const isPage = url === "/" || existsSync(join(out, url, "index.html"));
    if (!isPage && !existsSync(join(out, url))) fail(`${page}: links to missing file ${url}`);
  }
}

for (const name of textCopies) {
  const path = join(out, name);
  if (!existsSync(path) || !readFileSync(path, "utf8").startsWith("# Tony Baker")) {
    fail(`${name}: missing or does not start with the expected heading`);
  }
}

const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const entries = sitemap.match(/<url>/g)?.length ?? 0;
const dated = sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)?.length ?? 0;
if (entries === 0 || dated !== entries) fail(`sitemap.xml: ${dated} of ${entries} entries have a date`);

const assets = readdirSync(join(out, "assets"));
const gzipKb = (extension) =>
  assets
    .filter((name) => name.endsWith(extension))
    .reduce((total, name) => total + gzipSync(readFileSync(join(out, "assets", name))).length, 0) / 1024;

for (const [kind, budget] of Object.entries(budgetKb)) {
  const size = gzipKb(`.${kind}`);
  console.log(`${kind.toUpperCase()}: ${size.toFixed(1)} KB gzipped (budget ${budget} KB)`);
  if (size > budget) fail(`${kind} is over budget: ${size.toFixed(1)} KB > ${budget} KB`);
}

if (failures.length > 0) {
  console.error(`\nBuild check failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(
  `Build check passed: ${Object.keys(pages).length} pages and ${textCopies.length} text copies built, all local links resolve.`,
);
