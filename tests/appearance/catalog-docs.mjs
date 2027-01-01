// Run after docs:generate. Check the copyable snippets as independent TypeScript modules.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { COMPONENT_SECTIONS, localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { translateChinese } from "../../components/foundations/language/messages.ts";
import { dependencies } from "./inventory.mjs";

const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
const snippets = new Map();
const enterprise = new Set(COMPONENT_SECTIONS.find(section => section.title === "Enterprise components").entries.map(slugOf));
const sources = new Set();
let properties = 0;
for (const entry of localEntries) {
  const slug = slugOf(entry);
  const doc = JSON.parse(readFileSync(".fanoquench-ui-docs/" + slug + ".json", "utf8"));
  assert.ok(Object.keys(doc.snippets).length, slug);
  assert.match(doc.path, /^(components\/(base|application)\/.+\.tsx|styles\/(theme|typography)\.css)$/);
  assert.equal(doc.source, readFileSync(doc.path, "utf8"), slug);
  if (enterprise.has(slug)) {
    for (const text of [entry.name, entry.description]) assert.match(translateChinese(text), /\p{Script=Han}/u, slug);
  }
  for (const ref of [doc, ...(doc.alternatives ?? [])]) {
    if (enterprise.has(slug)) {
      sources.add(ref.path);
      assert.ok(ref.props.length, ref.name);
    }
    for (const prop of ref.props) {
      if (enterprise.has(slug)) {
        const context = ref.name + "." + prop.name;
        assert.ok(prop.type && typeof prop.required === "boolean", context);
        assert.match(prop.description, /[a-z]/i, context);
        properties++;
      }
      if (prop.description) assert.match(prop.descriptionZh, /[\u4e00-\u9fff]/, slug + " " + prop.name + ": " + prop.description);
    }
  }
  assert.ok(!JSON.stringify(doc.props).includes(process.cwd().replaceAll("\\", "/")), slug);
  if (slug === "form" || slug === "pro-form") {
    const props = new Map(doc.props.map(prop => [prop.name, prop]));
    assert.equal(props.get("onSubmit")?.required, true);
    for (const name of ["values", "onValuesChange", "onRequestLeave", "submitDisabled", "load", "guardRef", "onSaved"]) {
      assert.equal(props.get(name)?.required, false, slug + "." + name);
    }
    if (slug === "pro-form") {
      assert.equal(props.get("actions")?.required, false);
      assert.match(doc.snippets["Save draft"], /onValuesChange=/);
    }
  }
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

// Trace public implementations separately from demo snippets and template pages.
const { files, packages } = dependencies([...sources]);
for (const file of files) {
  assert.doesNotMatch(file, /^(app\/|components\/application\/(docs|enterprise|app-shell)\/)/, file);
}
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
for (const name of packages) assert.ok(manifest.dependencies[name], name);
console.log(enterprise.size, "enterprise entries,", properties, "bilingual props,", files.length, "files,", packages.length, "packages");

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
