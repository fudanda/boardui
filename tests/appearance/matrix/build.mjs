// Run from the repository root in an idle checkout. Build a local test route only.
// The source fixture is removed even on failure. Rebuild normally before distribution.
import { mkdir, readFile, writeFile, unlink, rmdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { examples } from "../../../components/application/app-shell/local-examples.ts";
import { localEntries, slugOf } from "../../../components/application/docs/components-index.ts";

const dir = "app/variant-matrix";
execFileSync(process.execPath, ["scripts/catalog-docs.mjs"], { stdio: "inherit" });
const cases = [];
const routes = new Map();
for (const entry of localEntries) {
  const slug = slugOf(entry);
  const doc = JSON.parse(await readFile(".fanoquench-ui-docs/" + slug + ".json", "utf8"));
  for (const variant of Object.keys(doc.snippets)) {
    cases.push([slug, variant]);
    if (variant === "Page") routes.set(slug, slug === "chat-starter" ? "" : examples[slug][0]);
  }
}
const imports = Array.from(routes, ([slug, route], i) =>
  'import P' + i + ' from "@/app' + route + '/page";').join("\n");
const pages = Array.from(routes, ([slug], i) => JSON.stringify(slug) + ":P" + i).join(",");
const fixture = await readFile(new URL("fixture.jsx", import.meta.url), "utf8");
await mkdir(dir);
try {
  await writeFile(dir + "/page.jsx", fixture.replace("// PAGES", imports)
    .replace("/* routes */", pages).replace("[/* cases */]", JSON.stringify(cases)));
  console.log(cases.length + " variants including " + routes.size + " pages");
  execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit" });
} finally {
  await unlink(dir + "/page.jsx");
  await rmdir(dir);
}
