// Run after docs:generate. Check the copyable snippets as independent TypeScript modules.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { localEntries, slugOf } from "../../components/application/docs/components-index.ts";

const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
const snippets = new Map();
for (const entry of localEntries) {
  const slug = slugOf(entry);
  const doc = JSON.parse(readFileSync(".boardui-docs/" + slug + ".json", "utf8"));
  assert.ok(Object.keys(doc.snippets).length, slug);
  assert.match(doc.path, /^(components\/(base|application)\/.+\.tsx|styles\/(theme|typography)\.css)$/);
  assert.equal(doc.source, readFileSync(doc.path, "utf8"), slug);
  for (const ref of [doc, ...(doc.alternatives ?? [])]) {
    for (const prop of ref.props) {
      if (prop.description) assert.match(prop.descriptionZh, /[\u4e00-\u9fff]/, slug + " " + prop.name + ": " + prop.description);
    }
  }
  assert.ok(!JSON.stringify(doc.props).includes(process.cwd().replaceAll("\\", "/")), slug);
  if (slug === "sidebar") {
    assert.equal(doc.name, "NavigationLayout");
    assert.equal(doc.alternatives[0].name, "DashboardSidebar");
    assert.deepEqual(doc.alternatives[0].variants, ["Default", "Flat"]);
    assert.equal(doc.alternatives[0].source, readFileSync(doc.alternatives[0].path, "utf8"));
  }
  if (slug === "button") assert.equal(doc.props.find(p => p.name === "variant").defaultValue, '"primary"');
  for (const [key, code] of Object.entries(doc.snippets)) {
    snippets.set(slug + "-" + key.replaceAll(" ", "-") + ".tsx", code);
  }
}

const host = ts.createCompilerHost(options);
const load = host.getSourceFile;
host.getSourceFile = (file, ...args) => snippets.has(file)
  ? ts.createSourceFile(file, snippets.get(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  : load(file, ...args);
const program = ts.createProgram([...snippets.keys()], options, host);
const problems = [];
for (const path of snippets.keys()) {
  const file = program.getSourceFile(path);
  assert.ok(file, path);
  problems.push(...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file));
}
assert.equal(problems.length, 0, ts.formatDiagnostics(problems, host));
console.log(localEntries.length, "source files checked,", snippets.size, "example modules compiled");
