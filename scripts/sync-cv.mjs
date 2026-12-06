// Copies the two current CV PDFs into public/ under stable names and records
// their size and date in app/content/cv-files.json, which the site reads.
//
// Usage: pnpm sync-cv
// Set CV_SOURCE_DIR to read the PDFs from another folder.
import { copyFileSync, existsSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir =
  process.env.CV_SOURCE_DIR ??
  join(homedir(), "Dropbox", "Information", "CV and Resume");

const cvs = {
  engineering: {
    source: "Tony Baker CV - AI Engineering.pdf",
    target: "Tony-Baker-CV-AI-Engineering.pdf",
  },
  executive: {
    source: "Tony Baker CV - Executive.pdf",
    target: "Tony-Baker-CV-Executive.pdf",
  },
};

const missing = Object.values(cvs)
  .map(({ source }) => join(sourceDir, source))
  .filter((path) => !existsSync(path));
if (missing.length > 0) {
  console.error(`CV not found:\n  ${missing.join("\n  ")}`);
  console.error("Set CV_SOURCE_DIR to the folder that holds the PDFs.");
  process.exit(1);
}

const localDate = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const record = {};
for (const [profile, { source, target }] of Object.entries(cvs)) {
  const from = join(sourceDir, source);
  copyFileSync(from, join(root, "public", target));
  const { size, mtime } = statSync(from);
  record[profile] = { file: `/${target}`, bytes: size, updated: localDate(mtime) };
  console.log(`${source} -> public/${target} (${Math.round(size / 1024)} KB)`);
}

writeFileSync(
  join(root, "app", "content", "cv-files.json"),
  `${JSON.stringify(record, null, 2)}\n`,
);
console.log("Wrote app/content/cv-files.json");
