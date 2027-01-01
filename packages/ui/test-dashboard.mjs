// Run after build:ui. Only exercise the same public subpaths as a consuming app.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AccountMenu, DashboardShell, LockScreen, NavigationSearch, layouts } from "@fanoquench/ui/app-shell";
import { FanoQuenchUIProvider, PreferencePanel, defaultAdaptiveSettings, resolveAdaptiveLayout } from "@fanoquench/ui/appearance";
import { DashboardActivity, DashboardMetrics, ExtensionLayout, MasterDetailLayout, PluginCatalog, TrendCard } from "@fanoquench/ui/page-layout";
import { Switch } from "@fanoquench/ui/input";
import { enterpriseColumns, HierarchyTable, menuIcons, TreeTable, tablePreference } from "@fanoquench/ui/pro-table";

const noop = () => {};
const render = (element, locale = "zh-CN") => renderToStaticMarkup(h(FanoQuenchUIProvider, { locale }, element));
const css = readFileSync(new URL(import.meta.resolve("@fanoquench/ui/styles.css")), "utf8");
for (const marker of [".h-dvh", "data-fq-layout", "--fq-page-gap", "--fq-sidebar-width", "--fq-row-height"]) {
  assert.ok(css.includes(marker), "Missing adaptive styles: " + marker);
}
// Small-dashboard behavior must also ship through the public package.
const metric = { id: "online", label: "Active accounts", value: 23, caption: "7 days", delta: "", onClick: noop };
const cards = render(h(DashboardMetrics, { items: [metric, { ...metric, id: "hidden", visible: false }] }), "en-US");
assert.equal(cards.match(/data-slot="stat-card"/g)?.length, 1);
assert.match(cards, /role="button"[^>]*aria-label="Active accounts · 23"/);
assert.match(cards, /@min-\[22rem\]:grid-cols-2/);
assert.match(cards, /Active accounts<\/p>[\s\S]*23<\/p>[\s\S]*7 days<\/p>/);
assert.ok(cards.includes("@min-[56rem]:grid-cols-4"));
const long = render(h(DashboardMetrics, { items: [{ ...metric, caption: "A very long organization name" }] }), "en-US");
assert.doesNotMatch(long, /@min-\[22rem\]:grid-cols-2/);
assert.match(long, /A very long organization name/);
assert.ok(long.includes("@min-[58rem]:grid-cols-4"));
// At the 640px list breakpoint only the three flexible columns can shrink.
assert.ok(enterpriseColumns.reduce((sum, col) => sum + col.width, 0) <= 640 + 3 * 16);
const activity = hours => render(h(DashboardActivity, {
  title: "Daily events", toolbar: "Month picker", emptyText: "No matching activity",
  activity: [{ label: "Mon", hours }], describe: () => "by hour", peakLabel: () => "peak hour",
}), "en-US");
const calm = activity(Array(24).fill(0));
assert.match(calm, /Month picker[\s\S]*role="status"[^>]*>No matching activity/);
assert.doesNotMatch(calm, /<figure|by hour/);
assert.match(activity([1, ...Array(23).fill(0)]), /<figure[\s\S]*peak hour/);
const trend = render(h(TrendCard, {
  data: [{ label: "Mon", current: 0 }], compact: true, period: "week", title: "Logins",
  name: "Logins", rangeLabel: "Week", format: String, emptyText: "No matching logins",
  toolbar: "Week picker", footer: "UTC",
}), "en-US");
assert.match(trend, /Week picker[\s\S]*No matching logins[\s\S]*UTC/);
assert.doesNotMatch(trend, /role="slider"|min-h-82/);

const laptop = resolveAdaptiveLayout(defaultAdaptiveSettings, 1366, 768);
const short = resolveAdaptiveLayout(defaultAdaptiveSettings, 1366, 700);
assert.equal(laptop.tier, "laptop");
assert.equal(short.tier, laptop.tier);
assert.ok(short.rowHeight < laptop.rowHeight);
assert.ok(resolveAdaptiveLayout(defaultAdaptiveSettings, 390, 844).autoCollapse);
const standalone = render(h(ExtensionLayout, { title: "Plugins", standalone: true, onBack: noop },
  h(PluginCatalog, { label: "Extensions", items: [{ id: "notes", name: "Notes" }] })));
assert.match(standalone, /extension-standalone[\s\S]*返回列表[\s\S]*Notes/);

const icon = () => null;
const items = [{ key: "overview", label: "Overview", icon }, { key: "issues", label: "Issues", icon }];
const groups = [{ key: "home", label: "Home", icon, items }];
const props = {
  groups, selectedKey: "issues", onSelect: noop, onCollapsedChange: noop, brand: "Product",
  compactBrand: "P", heading: "Welcome", filterAction: "Filter", organization: "Team",
  account: { name: "Example", email: "sample@example.invalid", items: [items[0]], onSignOut: noop },
  favorites: { value: ["issues"], onChange: noop }, searchStorageKey: "scope",
  theme: { dark: true, onToggle: noop }, onPreferences: noop, onLock: noop,
  tabs: { tabs: items, active: "issues", onAction: noop },
};
for (const layout of layouts) {
  const html = render(h(DashboardShell, { ...props, layout }, "Page body"));
  for (const slot of ["dashboard-shell", "navigation-layout", "navigation-toolbar", "workspace-tabs", "workspace-content", "shell-content"]) {
    assert.ok(html.includes('data-slot="' + slot + '"'), slot + " in " + layout);
  }
  for (const text of ["面包屑", "快捷搜索", "收藏", "切换到浅色模式", "偏好设置", "账号菜单", "锁定工作区"]) {
    assert.ok(html.includes('aria-label="' + text + '"'), text + " in " + layout);
  }
  assert.match(html, /Welcome[\s\S]*Filter[\s\S]*Page body/);
  for (const token of ["--fq-page-gap", "--fq-header-height", "--fq-tabs-height"]) {
    assert.ok(html.includes(token), layout + " consumes " + token);
  }
  if (layout === "horizontal" || layout === "mixed") {
    assert.match(html, /@container\/primary/);
    const noTrail = render(h(DashboardShell, { ...props, layout, showBreadcrumb: false }, "Page body"));
    assert.doesNotMatch(noTrail, /data-slot="workspace-breadcrumb"/);
    assert.match(html, /data-slot="workspace-breadcrumb"/);
  }
  if (layout !== "horizontal") {
    assert.ok(html.includes("--fanoquench-ui-sidebar-width,var(--fq-sidebar-width,260px)"));
    const folded = render(h(DashboardShell, { ...props, layout, collapsed: true }, "Body"));
    assert.match(folded, /data-slot="sidebar"[^>]+w-\[60px\]/);
    assert.doesNotMatch(folded, /--fq-sidebar-width/);
  }
  assert.doesNotMatch(html, /Mertcan|\/templates\/|sample@example.invalid/);
}
const minimal = render(h(DashboardShell, { groups, selectedKey: "issues", showBreadcrumb: false, showMenuSearch: false }, "Body"));
assert.doesNotMatch(minimal, /快捷搜索|工作区标签|面包屑|账号菜单|<h1/);
const favorites = { value: ["stale"], eligible: ["overview"], onChange: noop };
assert.doesNotMatch(render(h(DashboardShell, { ...props, favorites })), /aria-label="收藏"/);
assert.match(render(h(DashboardShell, { ...props, favorites: { ...favorites, value: ["overview"] } })), /aria-label="收藏"/);
assert.match(minimal, /max-w-\[1300px\]/);
assert.doesNotMatch(render(h(DashboardShell, { groups, contentWidth: "fluid" }, "Body")), /max-w-\[1300px\]/);
const full = render(h(DashboardShell, { ...props, fullscreen: true }, "Body"));
assert.doesNotMatch(full, /data-slot="navigation-toolbar"|data-slot="sidebar"/);
assert.match(full, /退出全屏/);
assert.match(render(h(NavigationSearch, { groups, shortcut: false }), "en-US"), /Quick Search/);
assert.match(render(h(AccountMenu, { name: "Example" }), "en-US"), /Account menu/);
assert.equal(renderToStaticMarkup(h(LockScreen, { locked: false })), "");
const master = { selectedKey: "a", onSelectionChange: noop, onBackToList: noop, master: () => "List", detailTitle: "Details" };
assert.match(render(h(MasterDetailLayout, { ...master, compactDetailOpen: true }, "Record")), /返回列表/);
const preference = tablePreference([{ id: "__tree", label: "名称" }, { id: "value", label: "Hidden" }], { hidden: ["value"] });
const tree = render(h(TreeTable, { label: "选项", searchLabel: "搜索记录", preference, onPreferenceChange: noop,
  columns: [{ id: "value", label: "Hidden", value: item => item.id }], nodes: [
    { id: "a", label: "Alpha" }, { id: "b", parentId: "a", label: "Beta" },
  ],
}));
assert.match(tree, /搜索记录/);
assert.match(tree, /全部展开/);
assert.match(tree, /Alpha/);
assert.doesNotMatch(tree, /Hidden/);
const hierarchy = {
  title: "Organization", label: "Units", nodes: [
    { id: "a", label: "Engineering" }, { id: "b", parentId: "a", label: "Product" },
  ],
  create: { label: "New unit", onClick: noop },
  status: { label: "State", value: "all", options: [{ id: "all", label: "Any state" }], onChange: noop },
  columns: [{ id: "level", label: "Level", value: item => item.parentId ? 2 : 1, pinEnd: true }],
  icon: () => menuIcons(text => text)[0].icon,
  expandedKeys: ["a"], query: "uncommitted",
};
const remote = render(h(HierarchyTable, { ...hierarchy, appliedQuery: "" }));
for (const text of ["Organization", "New unit", "Any state", "Product", 'data-hierarchy-id="b"', 'data-resize="level"']) {
  assert.ok(remote.includes(text), text);
}
assert.doesNotMatch(render(h(HierarchyTable, hierarchy)), /Product/);
assert.doesNotMatch(render(h(HierarchyTable, { ...hierarchy, appliedQuery: "", create: undefined })), /New unit/);
assert.match(render(h(Switch, { "aria-label": "启用", isSelected: true, onChange: noop })), /role="switch"/);
function displayPanel(mode, horizontal = false) {
  return h(PreferencePanel, {
    labels: { categories: "Categories", inherit: "Default", locked: "Locked", search: "Search", clear: "Clear", empty: "Empty" },
    groups: [{ id: "appearance", label: "Appearance", fields: [{
      id: "adaptive", label: "Display", kind: "adaptive", horizontal, onChange: noop,
      value: { ...defaultAdaptiveSettings, mode, compactSpacing: false },
    }] }],
  });
}
const auto = render(displayPanel("auto"));
for (const text of ["自动适配", "紧凑", "标准", "宽松", "小屏自动收起侧边栏", "自动调整页面间距"]) {
  assert.ok(auto.includes(text), text);
}
assert.equal(auto.match(/role="switch"/g)?.length, 4);
assert.match(auto, /data-slot="adaptive-controls"/);
const horizontal = render(displayPanel("auto", true), "en-US");
assert.match(horizontal, /<input(?=[^>]*aria-label="Collapse sidebar on small screens")(?=[^>]*disabled)[^>]*>/);
assert.doesNotMatch(horizontal, /<input(?=[^>]*aria-label="Adjust table density")(?=[^>]*disabled)[^>]*>/);
for (const mode of ["compact", "standard", "comfortable"]) {
  const fixed = render(displayPanel(mode), "en-US");
  for (const label of ["Auto fit", "Compact", "Standard", "Spacious"]) assert.ok(fixed.includes(label), label);
  assert.doesNotMatch(fixed, /role="switch"/);
}
console.log("Verified public DashboardShell layouts, adaptive settings, account, search, compact detail, tree preferences and switch.");
