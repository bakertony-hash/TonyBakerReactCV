// Static hosts serve /404.html for unknown addresses. The not-found page is
// prerendered at /404, so copy it to the name the host looks for.
import { execFileSync } from "node:child_process";
import { copyFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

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
