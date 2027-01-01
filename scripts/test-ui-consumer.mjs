// By default exercise the workspace package. Pass an isolated npm project to verify its installed tarball.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const library = join(root, "packages/ui");
const compiler = createRequire(import.meta.url).resolve("typescript/bin/tsc");
const temporary = process.argv[2] && mkdtempSync(join(resolve(process.argv[2]), ".ui-consumer-"));
const cwd = temporary || library;
const run = (...args) => execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
try {
  if (temporary) {
    for (const file of ["test-consumer.mts", "test-dashboard.mjs"]) copyFileSync(join(library, file), join(cwd, file));
  }
  for (const [module, resolution] of [["NodeNext", "NodeNext"], ["ESNext", "Bundler"]]) {
    run(compiler, "--strict", "--noEmit", "--target", "ES2022", "--types", "react,react-dom",
      "--noUncheckedSideEffectImports", "--module", module, "--moduleResolution", resolution, "test-consumer.mts");
  }
  run("test-dashboard.mjs");
  console.log("Verified public types and stylesheet imports with NodeNext and Bundler.");
} finally {
  if (temporary) rmSync(temporary, { recursive: true, force: true, maxRetries: 3 });
}
