// bun run build:ui && bun run test:ui:archive [--serve]
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const project = mkdtempSync(join(tmpdir(), "fq-ui-archive-"));
const library = join(root, "packages/ui");
const installed = join(project, "node_modules/@fanoquench/ui");
const read = file => readFileSync(file, "utf8");
const manifest = JSON.parse(read(join(library, "package.json")));
const serve = process.argv.includes("--serve");
const html = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>FanoQuench UI</title>
<link rel="stylesheet" href="/consumer.css">
<div id="root"></div>
<script type="module" src="/consumer.js"></script>`;

function run(cwd, ...cmd) {
  const result = Bun.spawnSync(cmd, { cwd, stdout: "inherit", stderr: "inherit" });
  assert.equal(result.exitCode, 0, cmd.join(" "));
}

try {
  writeFileSync(join(project, "package.json"), JSON.stringify({ name: "ui-archive-test", private: true, type: "module" }));
  run(root, "npm", "pack", "./packages/ui", "--ignore-scripts", "--silent", "--pack-destination", project);
  const [tarball] = readdirSync(project).filter(file => file.endsWith(".tgz"));
  const digest = createHash("sha256").update(readFileSync(join(project, tarball))).digest("hex");
  console.log("UI SHA-256", digest);
  run(project, "npm", "install", "--prefer-offline", "--ignore-scripts", "--no-audit", "--no-fund",
    "./" + tarball, "react@19.3.1", "react-dom@19.3.1", "@types/react@19.3.0", "@types/react-dom@19.3.0");

  const dependencies = Object.keys(JSON.parse(read(join(project, "package-lock.json"))).packages);
  for (const name of Object.keys(manifest.peerDependenciesMeta)) {
    assert.ok(!dependencies.includes("node_modules/" + name), "Unexpected editor dependency " + name);
  }
  for (const peer of ["react", "react-dom"]) {
    const path = "node_modules/" + peer;
    assert.deepEqual(dependencies.filter(name => name.endsWith(path)), [path]);
  }
  for (const name of dependencies) {
    assert.doesNotMatch(name, /node_modules\/(next|antd|@ant-design\/.*|@fudanda\/.*|@fanoquench\/(?!ui$).*)$/i);
  }
  assert.deepEqual(JSON.parse(read(join(installed, "package.json"))), manifest);
  const files = readdirSync(installed, { recursive: true, withFileTypes: true }).filter(file => file.isFile());
  for (const file of files) {
    const name = relative(installed, join(file.parentPath, file.name)).replaceAll("\\", "/");
    assert.match(name, /^(LICENSE|NOTICE|README\.md|package\.json|dist\/.+\.(js|d\.ts|css))$/);
    if (name !== "package.json") assert.equal(read(join(installed, name)), read(join(library, name)), name);
    if (["LICENSE", "NOTICE"].includes(name)) continue;
    assert.doesNotMatch(read(join(installed, name)), /\b(?:arcbase|board\s*ui|antd)\b|@fudanda\/|@ant-design\/|\bbui-/i, name);
  }
  const entries = Object.keys(manifest.exports).filter(name => !name.endsWith(".css"));
  const imports = entries.map(name => "import " + JSON.stringify(manifest.name + name.slice(1)) + ";");
  writeFileSync(join(project, "entries.mjs"), imports.join("\n"));
  run(project, "node", "entries.mjs");
  run(root, "node", "scripts/test-ui-consumer.mjs", project);
  copyFileSync(join(root, "tests/archive/consumer.jsx"), join(project, "consumer.jsx"));
  run(project, "bun", "build", "./consumer.jsx", "--target=browser", "--outdir=web", "--production");
  for (const file of ["consumer.js", "consumer.css"]) assert.ok(read(join(project, "web", file)).length);
  console.log("Archive consumer verified:", files.length, "files,", Object.keys(manifest.exports).length, "entries.");
  if (serve) {
    const server = Bun.serve({
      hostname: "127.0.0.1", port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname;
        if (path === "/") return new Response(html, { headers: { "Content-Type": "text/html" } });
        if (path === "/consumer.js" || path === "/consumer.css") return new Response(Bun.file(join(project, "web", path.slice(1))));
        return new Response(null, { status: 404 });
      },
    });
    console.log("Fixture", server.url.href);
    await new Promise(resolve => process.once("SIGINT", resolve));
    await server.stop();
  }
} finally {
  rmSync(project, { recursive: true, force: true, maxRetries: 3 });
}
