import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import ts from "typescript";
import postcss from "postcss";

const root = resolve(import.meta.dirname, "..");
const library = join(root, "packages/ui");
const dist = join(library, "dist");
const read = file => readFileSync(file, "utf8");
const manifest = JSON.parse(read(join(library, "package.json")));
const local = path => relative(root, path).split(sep).join("/");
const dependencies = { ...manifest.peerDependencies, ...manifest.dependencies };
const sources = new Set();
const options = {
  strict: true, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  declaration: true, removeComments: true, skipLibCheck: true, types: ["react", "react-dom"],
  rootDir: root, outDir: dist, paths: { "@/*": [join(root, "*")] },
};
const program = ts.createProgram([join(library, "index.ts"), join(library, "editors.ts")], options);
const diagnostics = ts.getPreEmitDiagnostics(program);
if (diagnostics.length) throw Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCanonicalFileName: file => file, getCurrentDirectory: () => root, getNewLine: () => "\n",
}));

for (const source of program.getSourceFiles()) {
  if (source.isDeclarationFile || program.isSourceFileFromExternalLibrary(source)) continue;
  const path = local(source.fileName);
  if (!/^(hooks\/use-count-up\.ts$|packages\/ui\/|utils\/|styles\/presets\/presets\.ts$|components\/(base\/|foundations\/|application\/(data-tools\/|metrics\/|editors\/|files\/(avatar-cropper|file-browser|file-items|model|preview)\.|configuration\/(settings|details|policy-editor|schema-form|model)\.|enterprise\/(hierarchy-table|menu-icons|user-directory|role-controls|enterprise-form|enterprise-table|plugin-catalog)\.|data-transfer\/(import-dialog|export-button|download-link|model)\.|organization\/(model|selection-list|entity-picker|permissions|transfer|user-display)\.|auth\/(auth-frame|access-tokens|sensitive|security-forms|security-model|captcha|external-login|sessions|use-attempt)\.|page-layout\/(master-detail-layout|split-pane|model|nav-list-panel|page-container|extension-layout|section-navigation)\.|query-filter\/query-filter\.|analytics\/(presentation|model|records|series|breakdown|use-inspect)\.|dashboard\/(stat-cards|overview|trend-card)\.|dashboard\/navigation-|pro-table\/|pro-form\/|theme\/accent\.ts|app-shell\/preferences-drawer\.|settings\/(settings-appearance(-data|-preview)?|settings-rows|plugin-row)\.|theme\/(theme-toggle|use-accent-selection)\.|workspace\/(dashboard-shell|account-menu|navigation-search|lock-screen|preference-panel|app-shell|model|workspace-tabs|workspace-actions|preferences)\.)))/.test(path)
      || /(?:messages|bootstrap|import-site-preferences)\.ts$|\/brand\/|\/docs\/|\/examples\//.test(path)) {
    throw Error("Unexpected library source " + path);
  }
  sources.add(path);
}

// Keep one emitted module per source so all subpaths share contexts and React peers.
const files = new Map();
const result = program.emit(undefined, (file, code) => {
  const path = resolve(file);
  if (!path.startsWith(dist + sep)) throw Error("Unexpected output " + file);
  // Only rewrite module specifiers. Labels such as "Confirm import" are regular strings.
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, false);
  const edits = [];
  function collect(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier) edits.push(node.moduleSpecifier);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      edits.push(node.argument.literal);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      edits.push(node.arguments[0]);
    }
    ts.forEachChild(node, collect);
  }
  collect(source);
  let output = code;
  for (const literal of edits.reverse()) {
    if (!ts.isStringLiteral(literal)) throw Error("Expected static module reference in " + file);
    let name = literal.text;
    if (name.startsWith("@/")) {
      name = relative(dirname(path), join(dist, name.slice(2))).split(sep).join("/");
      if (!name.startsWith(".")) name = "./" + name;
    }
    if (name.startsWith(".")) name += ".js";
    else if (!Object.keys(dependencies).some(dep => name === dep || name.startsWith(dep + "/"))) {
      throw Error("Undeclared dependency " + name + " in " + file);
    }
    output = output.slice(0, literal.getStart(source)) + JSON.stringify(name) + output.slice(literal.end);
  }
  if (/@\/|boardui|\bbui-|\/templates\/|\/brand\/|node_modules|\b[A-Z]:[\\/]/i.test(output)) throw Error("Private reference in " + path);
  files.set(path, output);
});
if (result.emitSkipped) throw Error("Library emit skipped");

// Only scan the dependency graph. No consumer paths, catalogue examples or app CSS.
const css = [
  '@import "./styles/core.css" source(none);',
  '@import "./styles/components/navigation.css";',
  '@import "./styles/components/appearance-preview.css";',
  '@import "./styles/presets/ant/index.css";',
  '@import "./styles/presets/semi/index.css";',
  ...Array.from(sources).sort().map(path => '@source "./' + path + '";'),
].join("\n");
const compiled = execFileSync(process.execPath, [join(root, "node_modules/@tailwindcss/cli/dist/index.mjs"), "-i", "-", "--minify"], {
  cwd: root, input: css, encoding: "utf8", maxBuffer: 4 * 1024 * 1024,
  env: { ...process.env, RAYON_NUM_THREADS: "1" },
});
// theme.css also registers the site's template palettes in light, dark and
// @theme inline scopes. Remove those declarations only. A new reference from
// a public control must fail the build instead of silently losing its color.
const siteToken = /--(?:shadow-(?:map-composer|waitlist)|color-(?:agent-|ai-chat-|chart-agents-|composer-|questionnaire-|docs-|ticket-detail-|calendar-event-|project-board-|map-|team-menu-|stat-card-|background-recent-hire-|border-(?:ai-profile-|component-detail-|sidebar-profile-)))/;
const rules = postcss.parse(compiled);
rules.walkDecls(declaration => {
  if (siteToken.test(declaration.prop)) declaration.remove();
});
rules.walkRules(rule => {
  if (!rule.nodes.length) rule.remove();
});
const styles = rules.toString();
const remaining = styles.match(siteToken);
if (remaining) throw Error("Site-only theme reference: " + remaining[0]);
for (const token of [".fanoquench-ui-table", "--fanoquench-ui-ant-ready", "--fanoquench-ui-semi-ready", ".text-body-medium", ".bg-background-full"]) {
  if (!styles.includes(token)) throw Error("Missing compiled rule " + token);
}
if (/url\(|@import|@font-face|@source|boardui|\bbui-|agent-progress|ai-chat|\.landing-glass|\.recharts-|\.theme-logo|\.agent-thinking/i.test(styles)) {
  throw Error("Unexpected CSS resource or site rule");
}
files.set(join(dist, "styles.css"), styles);
// Strict consumers can import the stylesheet for side effects without a global *.css shim.
files.set(join(dist, "styles.d.ts"), "export {};\n");
for (const target of Object.values(manifest.exports)) {
  for (const file of typeof target === "string" ? [target] : Object.values(target)) {
    if (!files.has(resolve(library, file))) throw Error("Missing export " + file);
  }
}
if (!read(join(library, "LICENSE")).replaceAll("\r", "").includes(read(join(root, "LICENSE")).replaceAll("\r", "").trim())) {
  throw Error("Missing upstream license");
}
if (existsSync(dist) && readdirSync(dist).length && !existsSync(join(dist, "packages/ui/index.js"))) {
  throw Error("Refusing to replace unrecognized output directory");
}
rmSync(dist, { recursive: true, force: true });
for (const [file, data] of files) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}
console.log(manifest.name, manifest.version, sources.size, "source modules,", files.size, "files,", styles.length, "CSS characters");
