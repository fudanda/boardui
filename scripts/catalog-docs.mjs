// Build one public document per approved slug. No TypeScript compiler or filesystem access in the browser.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describeProp } from "./prop-descriptions.mjs";
import { describeEnterpriseProp } from "./enterprise-props.mjs";
import { examples } from "../components/application/app-shell/local-examples.ts";
import { localEntries, slugOf } from "../components/application/docs/components-index.ts";

const root = process.cwd();
const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const files = ["base", "blocks", "charts", "enterprise", "forms", "data", "interactions", "tools"].map(group => "components/application/docs/catalog-" + group + ".tsx");
const pages = new Map(localEntries.flatMap(entry => {
  const slug = slugOf(entry);
  const path = slug === "chat-starter" ? "/" : examples[slug]?.[0];
  return path ? [[slug, join("app", path, "page.tsx")]] : [];
}));
const settingsLayout = "app/settings/layout.tsx";
const program = ts.createProgram([...files, ...pages.values(), settingsLayout], options);
const checker = program.getTypeChecker();
const docs = new Map();
const out = ".fanoquench-ui-docs";
const native = new Set(["children", "className", "onClick", "onPress", "onAction", "onChange", "onSelectionChange",
  "onOpenChange", "isOpen", "isDisabled", "isReadOnly", "isRequired", "isInvalid", "disabled", "value", "defaultValue",
  "selectedKey", "selectedKeys", "defaultSelectedKeys", "defaultSelectedKey", "selectionMode", "aria-label", "name", "href"]);

function propsOf(symbol) {
  // Match ComponentProps, which infers from the final overload.
  const signature = checker.getTypeAtLocation(symbol).getCallSignatures().at(-1);
  const param = signature?.getParameters()[0];
  if (!param) return [];
  const pattern = param.valueDeclaration?.name;
  const defaults = new Map();
  if (pattern && ts.isObjectBindingPattern(pattern)) {
    for (const binding of pattern.elements) {
      if (binding.initializer) defaults.set((binding.propertyName ?? binding.name).getText(), binding.initializer.getText());
    }
  }
  const type = checker.getTypeOfSymbolAtLocation(param, symbol).getNonNullableType();
  const props = [];
  // TypeScript lists only common properties on a union. Keep the options specific to each mode too.
  const properties = new Map(type.getProperties().map(prop => [prop.getName(), prop]));
  if (type.isUnion()) {
    for (const variant of type.types) {
      for (const prop of variant.getProperties()) {
        if (!properties.has(prop.getName())) properties.set(prop.getName(), prop);
      }
    }
  }
  for (const prop of properties.values()) {
    const name = prop.getName();
    const shared = !!type.getProperty(name);
    const required = shared && !(prop.flags & ts.SymbolFlags.Optional);
    const local = prop.declarations?.some(d => !d.getSourceFile().fileName.includes("node_modules"));
    if (!local && (!shared || (!required && !native.has(name)))) continue;
    const field = checker.getTypeOfSymbolAtLocation(prop, symbol);
    const annotation = prop.valueDeclaration?.type;
    // A group-only field may have different types for single and multiple selection.
    const annotations = !shared && type.isUnion()
      ? type.types.map(variant => variant.getProperty(name)?.valueDeclaration?.type)
      : [annotation];
    const declared = new Map();
    for (const node of annotations) {
      if (node && node.kind !== ts.SyntaxKind.NeverKeyword) declared.set(node.getText(), node);
    }
    const explicit = [...declared].map(([text, node]) =>
      declared.size > 1 && ts.isFunctionTypeNode(node) ? "(" + text + ")" : text).join(" | ") || undefined;
    const values = field.isUnion() ? field.types.filter(t => !(t.flags & ts.TypeFlags.Undefined)) : [];
    const displayed = values.length && values.every(t => t.isStringLiteral() || t.isNumberLiteral())
      ? values.map(t => JSON.stringify(t.value)).join(" | ")
      : explicit ?? checker.typeToString(field, param.valueDeclaration);
    const typeText = displayed.replace(/import\("[^"]+"\)\./g, "").replace(/ \| undefined$/, "");
    const description = ts.displayPartsToString(prop.getDocumentationComment(checker));
    const fallback = !description && /catalog-(enterprise|forms|data|interactions|tools)\.tsx$/.test(symbol.getSourceFile().fileName)
      ? describeEnterpriseProp(symbol.text, name) : undefined;
    props.push({ name, required, type: typeText, defaultValue: defaults.get(name),
      description: fallback?.[0] ?? description, descriptionZh: description ? describeProp(description) : fallback?.[1] });
  }
  return props.sort((a,b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name, "en"));
}

function documentFor(symbol) {
  if (ts.isStringLiteral(symbol)) {
    if (!["styles/theme.css", "styles/typography.css"].includes(symbol.text)) throw Error("Unknown stylesheet");
    return { path: symbol.text, source: readFileSync(symbol.text, "utf8"), props: [] };
  }
  const imported = checker.getSymbolAtLocation(symbol);
  const file = checker.getAliasedSymbol(imported).valueDeclaration?.getSourceFile();
  if (!file) throw Error("Missing implementation for " + symbol.getText());
  const path = relative(root, file.fileName).replaceAll("\\", "/");
  if (!/^components\/(base|application)\/.*\.tsx$/.test(path)) throw Error("Not a public component: " + path);
  return { path, name: symbol.text, source: file.text, props: propsOf(symbol) };
}

// Use the actual live function and its imports, including hooks, types and local fixtures.
function snippet(file, fn) {
  const identifiers = new Set();
  function visit(node) {
    if (ts.isIdentifier(node)) identifiers.add(node.text);
    ts.forEachChild(node, visit);
  }
  visit(fn);
  const lines = ['"use client";', ""];
  for (const statement of file.statements.filter(ts.isImportDeclaration)) {
    const names = statement.importClause.namedBindings.elements.filter(e => identifiers.has(e.name.text));
    if (names.length) lines.push("import { " + names.map(n => n.getText()).join(", ") + " } from " + statement.moduleSpecifier.getText() + ";");
  }
  const code = fn.getText().replace(/\n    /g, "\n");
  const prefix = ts.isFunctionExpression(fn) ? "export default " : "export const Example = ";
  return [...lines, "", prefix + code + (ts.isArrowFunction(fn) ? ";" : "")].join("\n");
}

for (const path of files) {
  const file = program.getSourceFile(path);
  const declaration = file.statements.find(ts.isVariableStatement).declarationList.declarations[0];
  const registry = declaration.initializer.expression;
  for (const item of registry.properties) {
    const slug = item.name.text;
    if (docs.has(slug)) throw Error("Duplicate sample: " + slug);
    const [component, variants, overrides] = item.initializer.elements;
    const snippets = Object.fromEntries(variants.properties.map(v => [v.name.text, snippet(file, v.initializer)]));
    const doc = { ...documentFor(component), snippets };
    // Some entries offer multiple implementations. Store each source only once.
    if (overrides) {
      const implementations = new Map();
      for (const override of overrides.properties) {
        const name = override.initializer.text;
        if (!Object.hasOwn(snippets, override.name.text)) throw Error("Unknown variant: " + override.name.text);
        if (!implementations.has(name)) implementations.set(name, { ...documentFor(override.initializer), variants: [] });
        implementations.get(name).variants.push(override.name.text);
      }
      doc.alternatives = [...implementations.values()];
    }
    docs.set(slug, doc);
  }
}

for (const [slug, path] of pages) {
  if (docs.has(slug)) continue;
  const file = program.getSourceFile(path);
  const statement = file.statements.find(s => ts.isImportDeclaration(s) && s.moduleSpecifier.text.startsWith("@/components/application/"));
  const symbol = statement.importClause.namedBindings.elements[0].name;
  const workspace = examples[slug]?.[0].startsWith("/settings");
  const imports = [statement.getText()];
  if (workspace) imports.push('import { WorkspaceProvider } from "@/components/application/team-settings/workspace";');
  const element = "<" + symbol.text + " />";
  const jsx = workspace ? "<WorkspaceProvider>" + element + "</WorkspaceProvider>" : element;
  const code = imports.join("\n") + "\n\nexport default function Page() {\n  return " + jsx + ";\n}";
  const target = slug === "team-settings"
    ? program.getSourceFile(settingsLayout).statements.find(s => ts.isImportDeclaration(s) &&
      s.moduleSpecifier.text.endsWith("/workspace")).importClause.namedBindings.elements[0].name
    : symbol;
  docs.set(slug, { ...documentFor(target), snippets: { Page: code } });
}

mkdirSync(out, { recursive: true });
const slugs = new Set(localEntries.map(slugOf));
if (slugs.size !== localEntries.length) throw Error("Duplicate catalogue route");
for (const slug of slugs) {
  if (!/^[a-z0-9-]+$/.test(slug) || !docs.has(slug)) throw Error("Missing local example: " + slug);
  writeFileSync(join(out, slug + ".json"), JSON.stringify(docs.get(slug)));
}
if (docs.size !== slugs.size) throw Error("Unused samples found");
console.log("Generated", docs.size, "local documents with", [...docs.values()].reduce((n, d) => n + Object.keys(d.snippets).length, 0), "examples.");
