// Static hosts serve /404.html for unknown addresses. The not-found page is
// prerendered at /404, so copy it to the name the host looks for.
import { copyFileSync, readdirSync, rmSync } from "node:fs";

copyFileSync("build/client/404/index.html", "build/client/404.html");
console.log("Postbuild: build/client/404.html");

// The text routes (llms.txt and the Markdown profiles) also emit .data files
// that only client-side navigation would use. Nothing navigates to them.
for (const name of readdirSync("build/client")) {
  if (name.endsWith(".data")) rmSync(`build/client/${name}`);
}
