import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// Give every page a Content-Security-Policy that allows only its own inline scripts, by hash.
// The scripts change with each build, so the policy is written here and not in vercel.json.
// vercel.json sets frame-ancestors, which browsers ignore in a <meta> tag.
const inlineScript = /<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g;
function addPolicy(path) {
  const html = readFileSync(path, "utf8");
  const hashes = [...html.matchAll(inlineScript)].map(
    ([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
  );
  const policy = [
    "default-src 'self'",
    ["script-src 'self'", ...new Set(hashes)].join(" "),
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  const charset = /<meta charset="utf-8"\/?>/i;
  if (!charset.test(html)) throw new Error(`${path}: no charset tag to put the policy after`);
  writeFileSync(
    path,
    html.replace(charset, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`),
  );
}
const htmlFiles = readdirSync("build/client", { recursive: true }).filter((name) => name.endsWith(".html"));
for (const name of htmlFiles) addPolicy(`build/client/${name}`);
console.log(`Postbuild: security policy added to ${htmlFiles.length} pages`);

// Static hosts serve /404.html for unknown addresses. The not-found page is
// prerendered at /404, so copy it to the name the host looks for.
copyFileSync("build/client/404/index.html", "build/client/404.html");
console.log("Postbuild: build/client/404.html");

// Date every sitemap entry with the last commit, so search engines see when the site changed.
// Builds without git history (some CI clones) fall back to the build date, which on Vercel is the push.
function lastChanged() {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs"], { encoding: "utf8" }).trim();
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}
const lastmod = lastChanged() || new Date().toISOString().slice(0, 10);
const sitemap = readFileSync("build/client/sitemap.xml", "utf8").replaceAll(
  "</loc></url>",
  `</loc><lastmod>${lastmod}</lastmod></url>`,
);
writeFileSync("build/client/sitemap.xml", sitemap);
console.log(`Postbuild: sitemap dated ${lastmod}`);

// The text routes (llms.txt and the Markdown profiles) also emit .data files
// that only client-side navigation would use. Nothing navigates to them.
for (const name of readdirSync("build/client")) {
  if (name.endsWith(".data")) rmSync(`build/client/${name}`);
}
