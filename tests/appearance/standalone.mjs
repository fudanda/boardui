import { presets } from "../../styles/presets/presets.ts";
// Build outside the repo so Tailwind can't discover utilities in the docs site.
// Run from the repository root with Node 22+ and installed project dependencies.
import { copyFileSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";

import { dependencies, directories, inventory } from "./inventory.mjs";

const tables = process.argv.includes("--tables");
const gallery = process.argv.includes("--base");
const selected = presets.filter(({ id }) => process.argv.includes("--" + id));
if (selected.length > 1) throw new Error("Choose one standalone style");
const preset = selected.find(({ id }) => id !== "fanoquench-ui");
// Webpack's relative entry paths cannot cross Windows drive letters.
const base = process.platform === "win32" ? dirname(process.cwd()) : tmpdir();
const dir = mkdtempSync(join(base, "fanoquench-ui-standalone-"));
const files = [
  "components/base/buttons/button.tsx",
  "components/base/spinner/spinner.tsx",
  "components/base/input/input.tsx",
  "components/base/input/label.tsx",
  "components/base/input/hint-text.tsx",
  "components/base/select/select.tsx",
  "components/base/dropdown/menu-styles.ts",
  "components/foundations/icons/chevrons.tsx",
  "components/foundations/scroll-fade/scroll-fade.tsx",
  "components/foundations/direction/direction.tsx",
  "utils/cx.ts", "utils/directional-icon.ts", "utils/use-dismiss-on-outside-press.ts",
  "styles/core.css", "styles/theme.css", "styles/typography.css", "styles/tokens/controls.css",
  "styles/components/table.css", "styles/components/preferences.css", "styles/components/feedback.css", "postcss.config.mjs", "tsconfig.json",
];
if (preset) files.push(preset.entry);
if (tables) {
  files.push("styles/components/application.css", ...dependencies([
    "components/application/docs/catalog-enterprise.tsx",
    "components/application/docs/examples/data-grid-example.tsx",
    "components/application/data-table/data-table.tsx",
  ]).files);
} else if (gallery) {
  files.push("components/application/docs/base-gallery.tsx");
  for (const dir of directories) files.push(...inventory(dir).files);
}
for (const file of new Set(files)) {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  copyFileSync(file, join(dir, file));
}

console.log("Standalone project:", dir);
symlinkSync(join(process.cwd(), "node_modules"), join(dir, "node_modules"), "junction");
writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "fanoquench-ui-standalone", private: true }));
mkdirSync(join(dir, "app"));
writeFileSync(join(dir, "app/layout.tsx"), `
import "@/styles/core.css";
${tables ? 'import "@/styles/components/application.css";' : ""}
${preset ? 'import "@/' + preset.entry + '";' : ""}
import { DirectionProvider } from "@/components/foundations/direction/direction";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" dir="ltr" ${preset ? 'data-fanoquench-ui-preset="' + preset.id + '"' : ""}>
    <body><DirectionProvider locale="zh-CN">{children}</DirectionProvider></body>
  </html>;
}`);
writeFileSync(join(dir, "app/page.tsx"), tables ? `
"use client";
import { enterpriseSamples } from "@/components/application/docs/catalog-enterprise";
import { DataGridExample } from "@/components/application/docs/examples/data-grid-example";
import { DataTableExample } from "@/components/application/data-table/data-table";
export default function Example() {
  const Requests = enterpriseSamples["pro-table"][1]["Batch selection"];
  const Search = enterpriseSamples["query-filter"][1]["Instant search"];
  const Virtual = enterpriseSamples["virtual-table"][1]["Large dataset"];
  const Page = enterpriseSamples["page-container"][1].Default;
  const Layout = enterpriseSamples["master-detail-layout"][1].Default;
  const Contents = enterpriseSamples["section-navigation"][1].Default;
  const Form = enterpriseSamples["pro-form"][1].Default;
  const Edit = enterpriseSamples["editable-table"][1].Default;
  const Drawer = enterpriseSamples["drawer-form"][1].Default;
  const Tree = enterpriseSamples["tree-table"][1].Default;
  const Picker = enterpriseSamples["multi-tree-select"][1].Default;
  const Remote = enterpriseSamples["async-select"][1].Default;
  const Members = enterpriseSamples["tree-transfer"][1].Default;
  const Shell = enterpriseSamples["app-shell"][1].Default;
  const Tabs = enterpriseSamples["workspace-tabs"][1].Default;
  const Login = enterpriseSamples["login-form"][1].Default;
  const Secret = enterpriseSamples["secret-display"][1].Default;
  const Sessions = enterpriseSamples["session-list"][1].Default;
  const Configuration = enterpriseSamples["schema-form"][1].Default;
  const Files = enterpriseSamples["file-browser"][1].Default;
  const Logs = enterpriseSamples["log-detail"][1].Default;
  const Mixed = enterpriseSamples["mixed-chart"][1].Default;
  const Flow = enterpriseSamples["sankey-chart"][1].Default;
  const Import = enterpriseSamples["import-dialog"][1].Default;
  const Export = enterpriseSamples["export-button"][1].Default;
  const Policies = enterpriseSamples["policy-editor"][1].Default;
  const Relations = enterpriseSamples["relation-panel"][1].Default;
  const Permissions = enterpriseSamples["permission-tree"][1].Default;
  const Scope = enterpriseSamples["data-scope-picker"][1].Default;
  return <main><Logs /><Mixed /><Flow /><Files /><Import /><Export /><Configuration /><Policies /><Relations /><Login /><Secret /><Sessions /><Shell /><Tabs /><Members /><Permissions /><Scope /><Tree /><Picker /><Remote /><Form /><Edit /><Drawer /><Page /><Layout /><Contents /><Search /><Requests /><Virtual /><DataGridExample rowCount={200} /><DataTableExample pageSize={5} /></main>;
}
` : gallery ? `
import { BaseGallery } from "@/components/application/docs/base-gallery";
export default function Example() { return <main><BaseGallery /></main>; }
` : `
"use client";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";
export default function Example() {
  return <main className="flex max-w-md flex-col gap-4 bg-background-full p-4">
    <Button>保存</Button>
    <span className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.primary)}>共享样式</span>
    <Button className="h-12 rounded-full">业务覆盖</Button>
    <Input label="名称" isInvalid errorMessage="必填" />
    <Select label="角色" defaultSelectedKey="author">
      <SelectItem id="author">作者</SelectItem><SelectItem id="reader">读者</SelectItem>
    </Select>
  </main>;
}`);
const next = join(process.cwd(), "node_modules/next/dist/bin/next");
execFileSync(process.execPath, [next, "build", "--webpack"], { cwd: dir, stdio: "inherit" });
