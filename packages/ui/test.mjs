// Run after build:ui. Exercise Node's ESM resolver through the workspace package.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = resolve(import.meta.dirname, "../..");
const library = join(root, "packages/ui");
const read = path => readFileSync(path, "utf8").replaceAll("\r", "");
const pkg = JSON.parse(read(join(library, "package.json")));
const site = JSON.parse(read(join(root, "package.json")));
assert.equal(site.name, "@fanoquench/ui-site");
assert.equal(site.private, true);
assert.equal(pkg.name, "@fanoquench/ui");
assert.equal(pkg.type, "module");
assert.equal(read(join(library, "LICENSE")), read(join(root, "LICENSE")));
const optional = Object.keys(pkg.peerDependenciesMeta);
assert.deepEqual(Object.fromEntries(Object.entries(pkg.peerDependencies).filter(([key]) => !optional.includes(key))),
  { react: "^19.2.4", "react-dom": "^19.2.4" });
for (const key of optional) {
  assert.match(key, /^(?:codemirror|@codemirror\/[a-z-]+|@lezer\/highlight|react-markdown)$/);
  assert.equal(pkg.peerDependenciesMeta[key].optional, true);
  assert.equal(pkg.peerDependencies[key], site.dependencies[key]);
}
assert.deepEqual(Object.keys(pkg.dependencies).sort(),
  ["@internationalized/date", "@remixicon/react", "@tanstack/react-table", "motion", "react-aria-components", "recharts", "tailwind-merge"]);
for (const peer of ["react", "react-dom"]) {
  assert.equal(createRequire(join(root, "package.json")).resolve(peer), createRequire(import.meta.url).resolve(peer));
}

const paths = { button: "Button", "pro-table": "ProTable", "pro-form": "ProForm",
  "page-layout": "MasterDetailLayout",
  input: "Input", select: "Select", dropdown: "Dropdown", pagination: "Pagination",
  "app-shell": "AppShell", appearance: "FanoQuenchUIProvider", modal: "Modal", feedback: "Banner" };
const ui = await import(pkg.name);
assert.deepEqual(Object.keys(pkg.exports).sort(), [".", "./editors", "./styles.css", ...Object.keys(paths).map(key => "./" + key)].sort());
for (const [key, name] of Object.entries(paths)) {
  const child = await import(pkg.name + "/" + key);
  assert.equal(typeof child[name], "function");
  for (const [symbol, item] of Object.entries(child)) assert.equal(ui[symbol], item, symbol);
}
const editors = await import(pkg.name + "/editors");
for (const name of ["MarkdownEditor", "CodeEditor"]) {
  assert.equal(typeof editors[name], "function");
  assert.equal(ui[name], undefined, "editors must stay out of the default entry");
}
for (const name of ["Cascader","InlineEdit","PopConfirm","HoverCard","Steps","StepsForm","ModalStepsForm","DrawerStepsForm","FilterBuilder","SavedViews","DiffViewer","FieldDiff","JsonDiff","TextDiff","PermissionDiff","SortableList","SortableTree","Tour","FloatButton","BackTop","OverflowList","CronEditor","Tracker","Sparkline"]) assert.equal(typeof ui[name], "function", name);
const shell = await import(pkg.name + "/app-shell");
assert.deepEqual(shell.layouts, ["vertical", "horizontal", "mixed", "double", "grouped"]);
const noop = () => {};
for (const name of ["SettingsLayout", "SettingsSection", "SchemaForm", "PolicyEditor", "DetailPanel", "AccessTokenList", "TokenReceipt", "SensitiveText", "FileUpload", "NumberField"]) assert.ok(ui[name], name);
const render = (element, locale = "zh-CN") => renderToStaticMarkup(
  createElement(ui.FanoQuenchUIProvider, { locale }, element),
);
const { CheckCard, CheckCardGroup } = await import(pkg.name + "/select");
assert.equal(CheckCard.Group, CheckCardGroup);
const legacyCards = render(createElement(CheckCard, {
  label: "Storage", value: "cloud", onChange: noop, options: [{ id: "cloud", label: "Cloud" }, { id: "disk", label: "Disk" }],
}));
assert.equal(legacyCards.match(/type="radio"/g)?.length, 2);
assert.equal(legacyCards.match(/data-selected="true"/g)?.length, 1);
const groupCards = render(createElement(CheckCard.Group, {
  label: "Files", name: "files", multiple: true, defaultValue: ["one", "two"],
  options: ["one", { value: "two", title: "Cover", cover: "/cover.webp", description: "hidden description" }],
}, createElement(CheckCard, { value: "three", title: "Third", disabled: true })));
assert.equal(groupCards.match(/name="files"/g)?.length, 3);
assert.equal(groupCards.match(/data-selected="true"/g)?.length, 2);
assert.match(groupCards, /data-disabled="true"/);
assert.match(groupCards, /src="\/cover.webp"/);
assert.doesNotMatch(groupCards, /hidden description/);
const standalone = render(createElement(CheckCard, { title: "Reports", defaultChecked: true, actions: createElement("button", null, "More") }));
assert.match(standalone, /data-selected="true"/);
assert.ok(standalone.indexOf("</label>") < standalone.indexOf("<button"));
const pending = render(createElement(CheckCard, { title: "Reports", loading: true }));
assert.match(pending, /aria-busy="true"/);
assert.match(pending, /data-disabled="true"/);

// The virtualized tree exposes the full count to assistive technology before
// the browser measures the viewport, without mounting all sixty checkboxes.
const grants = Array.from({ length: 60 }, (_, i) => ({
  id: "menu-" + i, label: "Menu " + i, parentId: i ? "menu-0" : null,
}));
const permissionTree = nodes => render(createElement(ui.PermissionTree, {
  label: "Menus", nodes, value: ["menu-1"], onChange: noop,
}));
const smallTree = permissionTree(grants.slice(0, 5));
assert.equal(smallTree.match(/role="row"/g)?.length, 5);
assert.doesNotMatch(smallTree, /data-viewport="permissions"/);
const largeTree = permissionTree(grants);
assert.match(largeTree, /role="treegrid"/);
assert.match(largeTree, /aria-label="Menus"/);
assert.match(largeTree, /aria-rowcount="60"/);
assert.match(largeTree, /data-viewport="permissions"/);
assert.ok((largeTree.match(/role="row"/g) ?? []).length < 60);

const analytics = await import(pkg.name + "/page-layout");
for (const name of ["AnalyticsLayout", "ChartPair", "DataBar", "LineChart", "AreaChart", "BarChart", "MixedChart", "PieChart", "HeatmapChart", "LogDetail", "JsonViewer", "Timeline"]) {
  assert.equal(typeof analytics[name], "function", name);
}
const report = render(createElement(analytics.AnalyticsLayout, null, createElement(analytics.ChartPair, null,
  createElement(analytics.ChartPanel, { title: "Trend" }, createElement(analytics.LineChart, {
    points: Array.from({ length: 31 }, (_, i) => ({ label: String(i + 1), values: { ok: i } })),
    series: [{ id: "ok", label: "Success" }], onSelect: noop,
  })),
  createElement(analytics.ChartPanel, { title: "Status" }, createElement(analytics.PieChart, {
    items: [{ id: "success", label: "Success", value: 7 }],
  })),
)));
for (const slot of ["analytics-layout", "chart-pair", "series-chart", "pie-chart"]) assert.ok(report.includes('data-slot="' + slot + '"'), slot);
assert.match(report, /查看时间区间/);
assert.doesNotMatch(report, /role="group" aria-label="查看时间区间"/);
const viewer = render(createElement(analytics.JsonViewer, {
  value: { payload: '{"new_password":"sensitive-value"}' }, maskKeys: ["password"], defaultDepth: 3,
}));
assert.match(viewer, /••••/);
assert.doesNotMatch(viewer, /sensitive-value/);
assert.doesNotMatch(render(createElement(analytics.JsonViewer, {
  value: '{"token":"sensitive-value"', maskKeys: ["token"],
})), /sensitive-value/);
const tabs = [
  { key: "home", label: "Home", pinned: true },
  { key: "edit", label: "Edit", dirty: true },
  { key: "view", label: "View" },
];
const workspace = { tabs, active: "edit" };
assert.match(render(createElement(ui.VersionInfo, { version: "1.0", status: "SDK" })), /版本信息[\s\S]*1\.0/);
assert.match(render(createElement(ui.AccessTokenList, { empty: { title: "No keys", description: "Create one" } })), /No keys/);
for (const name of ["FileBrowser", "FileGridCard", "FilePreview", "FileAttachment", "FileDetail", "AvatarCropper",
  "EnterpriseForm", "EnterpriseSetupReceipt", "ProfileCard", "ProfileRow", "ProfileValueField"]) assert.equal(typeof ui[name], "function", name);
assert.equal(typeof ui.SettingsFooter, "function");
const formDate = render(createElement(ui.DatePicker, { label: "Birth date", fullWidth: true }), "en");
const dateControlId = formDate.match(/data-slot="date-trigger"[^>]* id="([^"]+)"/)?.[1];
assert.ok(dateControlId && formDate.includes('for="' + dateControlId + '"'));
assert.match(formDate, /data-slot="date-trigger"[^>]+w-full/);
assert.doesNotMatch(render(createElement(ui.DatePicker)), /data-slot="date-field"/);
const settingsFields = render(createElement(ui.ProfileCard, { responsive: true },
  createElement(ui.ProfileRow, { field: true, label: "Name" }, "Ada"),
  createElement(ui.ProfileRow, { label: "Status" }, "Active"),
));
assert.equal(settingsFields.match(/data-slot="profile-field"/g)?.length, 1);
const compactUpload = render(createElement(ui.FileUpload, {
  compact: true, allowedExtensions: ["png", "jpg"], maxBytes: 5 * 1024 * 1024,
}));
assert.match(compactUpload, /data-compact="true"/);
assert.match(compactUpload, /PNG, JPG/);
assert.doesNotMatch(render(createElement(ui.FileUpload)), /data-compact="true"/);
const companyName = "X".repeat(128);
const header = render(createElement(ui.ModalHeader, { title: "Assign enterprise administrator", description: companyName }));
assert.match(header, /<p[^>]*wrap-anywhere[^>]*>X{128}<\/p>/);
assert.equal(render(createElement(ui.EnterpriseSetupReceipt, { link: "", onClose: noop })), render(null));
const account = render(createElement(ui.ProForm, {
  label: "Administrator", initialValues: { administrator: "" }, onSubmit: noop,
}, () => createElement(ui.FormField, { name: "administrator", label: "Account", required: true,
  maxLength: 32, value: "", onChange: noop })));
assert.match(account, /maxlength="32"/i);
const hostUpload = render(createElement(ui.FileUpload, { maxBytes: 1024, allowedExtensions: [], upload: noop }));
assert.doesNotMatch(hostUpload, /accept=| · 文件大小上限/);
assert.match(hostUpload, /文件大小上限 1 KB/);
assert.match(render(createElement(ui.FileUpload, { upload: noop })), /accept="\.pdf,\.jpg,\.jpeg,\.png,\.xlsx"/);
const browserProps = {
  value: { ...ui.initialBrowser, page: 2, query: "opaque", folder: "dir" },
  files: [{ id: "one", name: "report.txt", kind: "text", size: 10 }],
  pageSize: 10, remote: { total: 11, path: [{ id: "dir", name: "January" }] },
};
const remoteFiles = render(createElement(ui.FileBrowser, browserProps));
assert.match(remoteFiles, /January[\s\S]*report\.txt[\s\S]*11[\s\S]*2 \/ 2/);
assert.match(remoteFiles, /搜索文件/);
assert.match(remoteFiles, /网格视图/);
const lockedFiles = render(createElement(ui.FileBrowser, {
  ...browserProps, hideSearch: true, lockView: true, selectable: false, onDownload: noop, actionsFor: () => ({}),
}));
assert.doesNotMatch(lockedFiles, /搜索文件|列表视图|网格视图|文件操作|type="checkbox"/);
assert.match(lockedFiles, /report\.txt/);
assert.doesNotMatch(render(createElement(ui.FileBrowser, { ...browserProps, error: "Denied" })), /report\.txt/);
const emptyFiles = { files: [], remote: { total: 0, path: [] }, hideSearch: true,
  emptyState: { title: "Empty folder", action: createElement("button", null, "Choose files") } };
assert.match(render(createElement(ui.FileBrowser, emptyFiles)), /Empty folder[\s\S]*Choose files/);
assert.doesNotMatch(render(createElement(ui.FileBrowser, emptyFiles)), /网格视图|列表视图/);
for (const state of [{ loading: true }, { error: "Denied" }]) {
  assert.doesNotMatch(render(createElement(ui.FileBrowser, { ...emptyFiles, ...state })), /Choose files/);
}
const proposed = shell.updateWorkspace(workspace, { type: "close", key: "edit" });
assert.equal(proposed.active, "view");
assert.equal(workspace.active, "edit");
assert.deepEqual(workspace.tabs.map(tab => tab.key), ["home", "edit", "view"]);
assert.deepEqual(shell.closeTargets(tabs, "edit", "closeAll").map(tab => tab.key), ["edit", "view"]);
const icon = () => null;
const groups = [{ label: "Group", key: "group", icon, items: tabs.map(tab => ({ ...tab, icon })) }];
for (const layout of shell.layouts) {
  const html = render(createElement(shell.AppShell, { groups, layout, selectedKey: "edit",
    breadcrumb: createElement(shell.Breadcrumb, { path: [tabs[0], tabs[1]] }),
    headerActions: createElement(shell.FavoriteMenus, { items: tabs, value: [], onChange: noop, onSelect: noop }),
    tabs: createElement(shell.WorkspaceTabs, { ...workspace, onAction: noop }),
  }, "Page body"));
  assert.ok(html.includes('data-layout="' + layout + '"'));
  assert.match(html, /Page body/);
  for (const label of ["工作区标签", "已打开的页面", "未保存", "关闭标签 · Edit", "标签操作", "面包屑", "收藏"]) {
    assert.ok(html.includes('aria-label="' + label + '"'), label + " in " + layout);
  }
  assert.ok(!html.includes("关闭标签 · Home"));
  assert.match(html, /data-slot="navigation-toolbar"/);
  const branded = collapsed => render(createElement(shell.AppShell, {
    groups, layout, selectedKey: "edit", sidebarBrand: "Brand sample", collapsed,
  }, "Body"));
  assert.equal(branded(false).includes("Brand sample"), layout !== "horizontal");
  assert.ok(!branded(true).includes("Brand sample"));
}
const login = render(createElement(ui.PasswordInput, { label: "登录密码", name: "password" }));
assert.match(login, /type="password"/);
assert.match(login, /autoComplete="current-password"/i);
assert.match(login, /aria-label="显示密码"/);
assert.match(render(createElement(ui.PasswordInput, { label: "Password", visible: true }), "en-US"), /aria-label="Hide password"/);
assert.match(render(createElement(ui.Pagination, { page: 2, totalPages: 5, onChange: noop })), /转到第 2 页/);
assert.match(render(createElement(ui.TreeSelect, { label: "部门", nodes: [], value: null, onChange: noop })), /请选择/);
assert.match(render(createElement(shell.OrganizationSwitcher, {
  organizations: [{ key: "a", label: "A" }], value: "a", pending: true, onChange: noop,
})), /正在切换组织…/);
for (const value of shell.layouts) {
  const picker = render(createElement(shell.NavigationLayoutPicker, { value, onChange: noop }));
  for (const label of ["左侧", "顶部", "混合", "双列", "分组"]) assert.ok(picker.includes(label), label);
  const cells = picker.match(/<button [^>]*role="radio"[^>]*>/g);
  assert.deepEqual(cells.map(cell => Number(cell.match(/ col-span-(\d+)/)[1])), [2, 2, 2, 3, 3]);
  assert.equal(cells.filter(cell => cell.includes("bg-segmented-control-selected-background")).length, 1);
  const selected = cells[shell.layouts.indexOf(value)];
  assert.match(selected, /aria-checked="true"/);
  assert.match(selected, /bg-segmented-control-selected-background/);
}
for (const showTabSwitcher of [true, false]) {
  for (const showFullscreen of [true, false]) {
    const html = render(createElement(shell.WorkspaceTabs, { ...workspace, onAction: noop, showTabSwitcher, showFullscreen }));
    assert.equal(html.includes('aria-label="已打开的页面"'), showTabSwitcher);
    assert.equal(html.includes('aria-label="全屏"'), showFullscreen);
    assert.match(html, /aria-label="标签操作"/);
  }
}
const modal = await import(pkg.name + "/modal");
const feedback = await import(pkg.name + "/feedback");
assert.deepEqual(Object.keys(modal).sort(), ["AlertDialog", "Modal", "ModalBody", "ModalFooter", "ModalHeader"]);
assert.deepEqual(Object.keys(feedback).sort(), ["Avatar", "Banner", "CopyButton", "DateTimeText", "Descriptions", "DictTag",
  "EllipsisText", "Empty", "ErrorState", "LoadingState", "OverflowTagList", "Result", "SessionClientTag", "StatusTag", "Toaster", "toast",
  "SortableList", "SortableTree", "moveItem", "Tour", "FloatButton", "BackTop", "OverflowList"].sort());
for (const [device, expected] of [["web", "网页"], ["mobile", "手机"], ["desktop", "桌面端"], ["other", "未知"]]) {
  const html = render(createElement(ui.SessionClientTag, { device, os: "OS", browser: "Browser" }));
  assert.ok(html.includes(expected));
  assert.match(html, /OS · Browser/);
}
assert.match(render(createElement(ui.SessionClientTag, { device: "web", label: "浏览器" })), /浏览器/);
assert.match(render(createElement(ui.DictTag, { value: 0, entries: [{ value: 0, label: "停用" }] })), /停用/);
assert.match(render(createElement(ui.DictTag, { value: "0", entries: [{ value: 0, label: "停用" }] })), /未知 · 0/);
assert.match(render(createElement(ui.LoadingState)), /加载中/);
const columns = [
  { id: "name", label: "名称", sortable: true, value: row => row.name },
  { id: "hidden", label: "内部字段", value: row => row.id },
];
const preference = ui.tablePreference(columns, { hidden: ["name", "hidden", "unknown"] });
assert.deepEqual(preference.hidden, ["hidden"]);
const remote = {
  label: "终端", columns, preference, onPreferenceChange: noop, onQueryChange: noop, onRefresh: noop,
  query: { page: 3, pageSize: 10, sort: { id: "name", descending: false } },
  getRowId: row => row.id, total: 22, data: [{ id: "21", name: "Zulu" }, { id: "22", name: "Alpha" }],
};
const page = render(createElement(ui.ProTable, remote));
// The implicit compact Table and adaptive ProTable use distinct CSS scopes.
const tableTag = page.match(/<table\b[^>]*>/)?.[0] ?? "";
assert.match(tableTag, /fanoquench-ui-pro-table/);
assert.match(tableTag, /data-size="(?:sm|md)"/);
assert.doesNotMatch(tableTag, /data-auto-size/);
assert.match(page, /Zulu[\s\S]*Alpha/);
assert.ok(!page.includes("内部字段"));
assert.deepEqual(ui.enterpriseColumns.map(c => c.id), ["name", "source", "status", "actions"]);
const enterprises = {
  query: remote.query, keyword: "not-a-local-match", onKeywordChange: noop, onQueryChange: noop,
  rows: [{ id: "21", name: "Zulu", enabled: false, external: "paused" },
    { id: "22", name: "Alpha", enabled: true, administrator: "example-admin" }],
  externalLabel: "External Provider", total: 22,
};
const readonlyList = render(createElement(ui.EnterpriseTable, { ...enterprises, actions: () => [] }));
assert.match(readonlyList, /Zulu[\s\S]*External Provider[\s\S]*已暂停[\s\S]*已停用[\s\S]*Alpha[\s\S]*example-admin[\s\S]*本地[\s\S]*已启用/);
assert.match(readonlyList, /搜索企业名称/);
assert.match(readonlyList, /maxlength="128"/i);
assert.doesNotMatch(readonlyList, /更多操作|>操作</);
const localList = render(createElement(ui.EnterpriseTable, { ...enterprises, total: undefined, keyword: " alpHa ",
  actions: row => row.external ? [] : [{ id: "assign", label: "Assign administrator", run: noop }],
}));
assert.match(localList, /Alpha[\s\S]*Assign administrator/);
assert.doesNotMatch(localList, /Zulu/);
const catalog = {
  label: "插件中心", items: [{ id: "one", name: "<Docs>", version: "1.0.2", enabled: true, description: "Details", publisher: "Tools" },
    { id: "two", name: "Read only", enabled: false }, { id: "three", name: "Available" }],
};
const secondary = render(createElement(ui.PluginCatalog, {
  label: "Apps", items: [{ id: "app", name: "Tasks", identifier: "org.tasks", keywords: ["internal.search"] }],
}));
assert.match(secondary, /Tasks[\s\S]*org\.tasks/);
assert.doesNotMatch(secondary, /internal\.search/);
const listing = render(createElement(ui.PluginCatalog, catalog));
assert.match(listing, /搜索插件[\s\S]*&lt;Docs&gt;[\s\S]*版本[\s\S]*1.0.2[\s\S]*Tools[\s\S]*Details[\s\S]*Read only/);
assert.doesNotMatch(listing, /role="switch"|<Docs>/);
const managing = render(createElement(ui.PluginCatalog, { ...catalog, onToggle: noop, canToggle: row => row.id === "one",
  actions: row => row.enabled && createElement(ui.Button, { onClick: noop }, "Configure plugin") }));
assert.equal(managing.match(/role="switch"/g)?.length, 2);
assert.equal(managing.match(/Configure plugin/g)?.length, 1);
assert.match(managing, /disabled/);
assert.match(render(createElement(ui.PluginCatalog, { ...catalog, items: [] })), /暂无可用插件/);
assert.doesNotMatch(render(createElement(ui.PluginCatalog, { ...catalog, loading: true })), /Read only/);
const unavailable = render(createElement(ui.PluginCatalog, { ...catalog, error: "加载失败", onRefresh: noop }));
assert.match(unavailable, /加载失败[\s\S]*重试/);
assert.doesNotMatch(unavailable, /Read only/);
const blank = { ...remote, data: [], total: 0 };
assert.match(render(createElement(ui.ProTable, blank)), /暂无数据/);
assert.match(render(createElement(ui.ProTable, { ...blank, filtered: true, onReset: noop })), /没有匹配的结果[\s\S]*清空筛选/);
assert.match(render(createElement(ui.ProTable, { ...blank, error: "服务不可用" })), /服务不可用[\s\S]*重试/);
const editor = render(createElement(ui.ProForm, {
  label: "编辑字典", initialValues: { meta: "{}" }, onSubmit: noop,
}, form => createElement(ui.Textarea, {
  label: "元数据", value: form.values.meta, onChange: meta => form.patch({ meta }),
})));
assert.match(editor, /元数据[\s\S]*<textarea[^>]*>{}<\/textarea>[\s\S]*保存/);
const draft = { name: "A", count: 0 };
const baseline = { name: "Original", count: 0 };
const changes = [];
const submitted = [];
let proceed;
const host = {
  id: "draft-form", label: "编辑", recordKey: "a", values: draft, initialValues: baseline,
  onValuesChange: next => changes.push(next), onRequestLeave: leave => { proceed = leave; },
  onSubmit: async (row, signal) => { assert.equal(signal.aborted, false); submitted.push(row); },
};
function controlledEditor(options = {}) {
  let state;
  const html = render(createElement(ui.ProForm, { ...host, ...options }, form => {
    state = form;
    return createElement(ui.FormField, {
      label: "名称", name: "name", value: form.values.name, onChange: name => form.patch({ name }),
    });
  }));
  return { html, state };
}
const first = controlledEditor({ errors: { name: "名称重复" }, message: "请检查" });
assert.match(first.html, /<form[^>]*id="draft-form"/);
assert.match(first.html, /请检查[\s\S]*名称重复/);
assert.doesNotMatch(first.html, /form-actions|type="submit"|alertdialog/);
assert.equal(first.state.dirty, true);
first.state.patch({ name: "edited" });
assert.deepEqual(changes, [{ name: "edited", count: 0 }]);
assert.equal(first.state.values, draft);
let left = false;
first.state.requestLeave(() => { left = true; });
assert.equal(left, false);
proceed();
assert.equal(left, true);
const second = controlledEditor({ recordKey: "b", values: { name: "B", count: 1 }, dirty: false,
  actions: () => createElement(ui.Button, { type: "submit" }, "提交草稿") });
assert.equal(second.state.dirty, false);
assert.match(second.html, /value="B"[\s\S]*提交草稿/);
await Promise.all([second.state.submit(), second.state.submit()]);
assert.deepEqual(submitted, [{ name: "B", count: 1 }]);
assert.equal(changes.length, 1);
assert.equal(second.state.initialValues, baseline);
for (const blocked of [{ saving: true }, { mode: "read" }]) {
  const { state } = controlledEditor(blocked);
  state.patch({ name: "ignored" });
  state.reset();
  await state.submit();
}
await controlledEditor({ submitDisabled: true }).state.submit();
assert.equal(changes.length, 1);
assert.equal(submitted.length, 1);
first.state.reset();
assert.deepEqual(changes.at(-1), baseline);
const panes = render(createElement(ui.MasterDetailLayout, {
  master: () => "字典列表", selectedKey: "entry", detailTitle: "字典项", onSelectionChange: noop,
}, "详情"));
assert.match(panes, /字典列表/);
const list = {
  title: "词典", items: [{ id: "a", label: "收款方式", description: "pay_method" }, { id: "b", label: "字段" }],
  query: { search: "search-by-server-only", page: 3 }, pageSize: 10, searchMaxLength: 42,
  selectedKey: "a", onSelectionChange: noop, onQueryChange: noop, total: 22, filters: "可见范围",
};
const panel = render(createElement(ui.NavListPanel, list));
assert.match(panel, /aria-live="polite"[^>]*>22</);
assert.match(panel, /maxLength="42"/i);
assert.match(panel, /可见范围[\s\S]*收款方式[\s\S]*字段/);
assert.match(panel, /aria-current="true"/);
assert.match(panel, /aria-current="page"[^>]*>3</);
assert.match(render(createElement(ui.NavListPanel, { ...list, total: undefined })), /没有匹配的结果/);
assert.match(render(createElement(ui.NavListPanel, { ...list, items: [], loading: true, total: 0 })), /加载中/);
assert.match(render(createElement(ui.NavListPanel, { ...list, error: "离线", onRetry: noop })), /离线[\s\S]*重试/);
assert.equal(analytics.ExtensionLayout, ui.ExtensionLayout);
const extension = (props = {}) => createElement(ui.ExtensionLayout, {
  title: "客户", toolbar: "Actions", ...props,
}, "AC-01");
const embedded = render(extension());
assert.doesNotMatch(embedded, /extension-standalone|返回列表/);
assert.match(embedded, /客户[\s\S]*Actions[\s\S]*AC-01/);
assert.match(render(extension({ standalone: true, onBack: noop })), /extension-standalone[\s\S]*h-dvh[\s\S]*返回列表[\s\S]*Actions[\s\S]*AC-01/);
assert.match(render(extension({ onBack: noop }), "en"), /Back to list/);
assert.match(render(extension({ onBack: noop, backLabel: "上一级" })), /上一级/);
const countedPage = render(createElement(ui.PageContainer, {
  title: "成员", titleExtra: createElement("span", null, "12 位"), toolbar: createElement("button", null, "新增"),
}, "内容"));
assert.match(countedPage, /data-slot="page-header"[\s\S]*data-slot="page-heading"[^>]*>成员<\/h1><span>12 位<\/span>[\s\S]*data-slot="page-actions"/);
assert.match(countedPage, /--fq-page-gap/);
assert.match(countedPage, /--fq-content-max/);
assert.match(render(createElement(ui.PageContainer, { title: "词典管理", scroll: "panels" },
  createElement(ui.SectionNavigation, { sections: [{ id: "items", label: "词条", content: "记录" }] }))),
  /词典管理[\s\S]*aria-label="分区"[\s\S]*词条[\s\S]*记录/);
assert.match(render(createElement(ui.Avatar, { initials: "A", color: "blue" })), /bg-blue-300[\s\S]*>A</);
const filter = render(createElement(ui.QueryFilter, {
  value: { text: "alice" }, empty: { text: "" }, onChange: noop, advanced: () => null,
  describe: value => [{ id: "keyword", label: value.text, clear: { text: "" } }],
}, ({ draft, update, submit }) => [
  createElement(ui.KeywordInput, { key: "search", label: "关键词", maxLength: 32, value: draft.text, onChange: text => update({ text }), onSubmit: submit }),
  createElement(ui.FilterSelect, { key: "type", label: "终端", options: [{ id: "web", label: "网页" }], value: "", onChange: noop }),
]));
assert.match(filter, /maxLength="32"/i);
assert.match(filter, /高级筛选[\s\S]*搜索[\s\S]*重置[\s\S]*移除筛选条件 alice/);
for (const method of ["success", "error", "info", "update", "dismiss"]) {
  assert.equal(typeof feedback.toast[method], "function", method);
}
for (const tone of ["success", "error", "warning", "info"]) {
  const html = renderToStaticMarkup(createElement(feedback.Banner, { tone }, "Sample"));
  assert.match(html, tone === "error" ? /role="alert"/ : /role="status"/);
  assert.match(html, /Sample/);
}
assert.equal(renderToStaticMarkup(createElement(feedback.Toaster)), "");
assert.deepEqual(ui.presetIds, ["fanoquench-ui", "ant", "semi"]);
const css = read(fileURLToPath(import.meta.resolve(pkg.name + "/styles.css")));
assert.ok(!/@import|@source|url\(|@font-face|agent-progress|\.landing-glass|ai-chat/.test(css));
for (const marker of ["--color-docs-", "--color-ticket-detail-", "--color-chart-agents-", "--color-composer-",
  "--color-map-", "--shadow-waitlist", "settings-modal", "theme-logo", "chat-send", "--color-stat-card-", ".recharts-"]) {
  assert.ok(!css.includes(marker), "Site-only CSS marker " + marker);
}
for (const token of ["--color-text-primary", "--color-background-full", "--color-accent-500",
  "--fanoquench-ui-control-radius", ".fanoquench-ui-table", "data-fanoquench-ui-preset"]) {
  assert.ok(css.includes(token), "Missing shared CSS " + token);
}
for (const id of ["ant", "semi"]) assert.ok(css.includes("--fanoquench-ui-" + id + "-ready:1"));
for (const marker of ["container:sections/inline-size", "max-width:1300px", "flex:2 14rem", ".bg-avatar-neutral-background",
  ".bg-blue-300", ".text-lime-700", ".text-pink-500", "--color-avatar-neutral-background:var(--color-background-primary-default)"]) {
  assert.ok(css.includes(marker), "Missing enterprise layout or avatar style " + marker);
}

const dist = join(library, "dist");
const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(item => item.isFile());
for (const item of files) {
  const path = join(item.parentPath, item.name);
  assert.match(item.name, /^(styles\.css|[\w-]+\.(js|d\.ts))$/);
  const text = read(path);
  assert.doesNotMatch(text, /@\/|@ai-sdk|@fudanda|@fanoquench\/(admin|client|react-core)|\bnext\/|boardui|\bbui-|node_modules|\/(templates|brand|team-members)\/|\/enterprise\/(?!(user-directory|hierarchy-table|menu-icons|role-controls|enterprise-form|enterprise-table|plugin-catalog)\.js)|\/auth\/(?!(auth-frame|access-tokens|sensitive|security-forms|security-model|captcha|external-login|sessions|use-attempt)\.js)|\/organization\/(?!(model|selection-list|entity-picker|permissions|transfer|user-display)\.js)/i, path);
}
console.log("Verified", pkg.name, pkg.version, files.length, "files and", Object.keys(pkg.exports).length, "entry points");
