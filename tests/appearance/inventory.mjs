import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import ts from "typescript";

const root = join(import.meta.dirname, "../..");
export const read = file => readFileSync(join(root, file), "utf8");
export const directories = readdirSync(join(root, "components/base"), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
const slash = file => normalize(file).replaceAll("\\", "/");
const cache = new Map();

// Include type imports and re-exports. No dependency on Next's file tracing
// or on modules pulled in by unrelated pages in the main application.
export function inventory(name) {
  const dir = "components/base/" + name;
  return dependencies(readdirSync(join(root, dir)).filter(x => /\.tsx?$/.test(x)).map(x => dir + "/" + x));
}

export function dependencies(entries) {
  const local = new Set(entries);
  const packages = new Set();
  for (const file of local) {
    if (!cache.has(file)) cache.set(file, ts.preProcessFile(read(file), true, true).importedFiles);
    for (const { fileName: id } of cache.get(file)) {
      if (!id.startsWith("@/") && !id.startsWith(".")) {
        packages.add(id.split("/").slice(0, id.startsWith("@") ? 2 : 1).join("/"));
        continue;
      }
      const path = id.startsWith("@/") ? id.slice(2) : slash(join(dirname(file), id));
      const suffixes = /\.tsx?$/.test(path) ? [""] : [".ts", ".tsx", "/index.ts", "/index.tsx"];
      const resolved = suffixes.map(ext => path + ext).find(file => existsSync(join(root, file)));
      if (!resolved) throw new Error(file + " cannot resolve " + id);
      local.add(resolved);
    }
  }
  return { files: [...local].sort(), packages: [...packages].sort() };
}
