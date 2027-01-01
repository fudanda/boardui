# FanoQuench UI

React 19 ESM components. Install the checked local archive alongside matching React and React DOM versions satisfying `^19.2.4`. Load the compiled stylesheet once in the application entry. It includes Tailwind preflight, semantic tokens, control styles and all three presets. The host supplies fonts. No Tailwind scanner or source alias is needed.

```tsx
import { Button, FanoQuenchUIProvider } from "@fanoquench/ui";
import "@fanoquench/ui/styles.css";

export function Example() {
  return <FanoQuenchUIProvider locale="zh-CN" defaultValue={{ preset: "fanoquench-ui", mode: "system" }}>
    <Button>保存</Button>
  </FanoQuenchUIProvider>;
}
```

Use one provider per document. Choose `fanoquench-ui`, `ant` or `semi` via `value` and `onChange` or `useAppearance().change`. The provider applies the preset to `html[data-fanoquench-ui-preset]`, including portalled content. Use BCP 47 locales for direction. English and Simplified Chinese control labels are built in. Set matching lang and dir on the document for server rendering. The host owns its data and persistence. Omit `persist` and supply ProTable's `preference` and `onPreferenceChange` for host-managed settings.

| Entry | Main API |
| --- | --- |
| `@fanoquench/ui/button` | Button, ButtonLink, buttonStyles |
| `@fanoquench/ui/input` | Input, PasswordInput, PasswordStrength, SearchField, Checkbox, Textarea |
| `@fanoquench/ui/select` | Select, SelectItem, TreeSelect, MultiTreeSelect, TreeNode, CheckCard, CheckCardGroup, Cascader |
| `@fanoquench/ui/dropdown` | Dropdown, DropdownTrigger, DropdownPopover, DropdownGroup, DropdownItem, DropdownDivider, ActionMenu, SplitButton |
| `@fanoquench/ui/pagination` | Pagination |
| `@fanoquench/ui/pro-table` | ProTable, EnterpriseTable, HierarchyTable, ProColumn, TableQuery, TablePreference, tablePreference, TableActions, TablePagination, QueryFilter, KeywordInput, FilterSelect, StatusSelect, ActiveFilters, SearchToolbar, FilterChip, FilterBuilder, SavedViews, DiffViewer, FieldDiff, JsonDiff, TextDiff, PermissionDiff |
| `@fanoquench/ui/page-layout` | PageContainer, ExtensionLayout, PluginCatalog, UserDirectory, ChartPanel, MasterDetailLayout, SplitPane, PaneLayout, NavListPanel, NavListItem, SectionNavigation, ScrollRegion, Tracker, Sparkline |
| `@fanoquench/ui/pro-form` | ProForm, FormField, EnterpriseForm, EntityReference, SchemaForm, ModalForm, DrawerForm, FormState, ControlledProFormProps, FormHandler, FieldErrors, Cascader, InlineEdit, PopConfirm, HoverCard, Steps, StepsForm, ModalStepsForm, DrawerStepsForm, CronEditor |
| `@fanoquench/ui/app-shell` | AppShell, DashboardShell, NavigationHost, NavigationLayoutPicker, WorkspaceTabs, TabSwitcher, FavoriteMenus, OrganizationSwitcher, Breadcrumb, NavigationProgress, PreferenceDrawer, Drawer |
| `@fanoquench/ui/appearance` | FanoQuenchUIProvider, FanoQuenchUIAppearance, DirectionProvider, useAppearance, presetIds, PreferencesDrawer, PreferencePanel, useAdaptiveLayout, defaultAdaptiveSettings, resolveAdaptiveLayout |
| `@fanoquench/ui/modal` | Modal, ModalHeader, ModalBody, ModalFooter, AlertDialog |
| `@fanoquench/ui/feedback` | Avatar, Banner, Empty, LoadingState, ErrorState, Result, StatusTag, DictTag, SessionClientTag, EllipsisText, CopyButton, Descriptions, DateTimeText, OverflowTagList, toast, Toaster, SortableList, SortableTree, Tour, FloatButton, BackTop, OverflowList |
| `@fanoquench/ui/editors` | CodeEditor, MarkdownEditor |

All entries except the optional editors are also available from the package root. Give AppShell a bounded parent height for internal scrolling.

### Enterprise tools

`Cascader` requires unique node IDs. Search covers loaded paths. Provide `loadChildren` to fetch another level and honor its abort signal. `StepsForm` and its modal and drawer variants keep drafts while switching steps. Validate again on the server before saving.

`FilterBuilder` returns a typed condition tree. Use `matchesFilter` for complete local datasets. For paginated APIs send the supported conditions to the host before pagination. `SavedViews` accepts controlled views containing filters, sort, columns and page size. The host owns persistence and access by user and organization. Supply serializable filters and use stable column IDs. Diff components compare supplied snapshots. Mask sensitive fields at the source, and use `maskKeys` for display.

`CronEditor` previews five numeric UTC fields with lists, ranges and steps. It schedules no jobs. `Tracker` needs unique interval IDs. Set missing sparkline samples to `null` to break the line.

### Optional editors

Import editors only from `@fanoquench/ui/editors`. To use this entry install its optional peers in the consuming app.

```sh
bun add codemirror@6 @codemirror/view@6 @codemirror/state@6 @codemirror/language@6 @codemirror/lang-json@6 @codemirror/lang-sql@6 @codemirror/lang-javascript@6 @lezer/highlight@1 react-markdown@10
```

```tsx
import { useState } from "react";
import { CodeEditor, MarkdownEditor } from "@fanoquench/ui/editors";

export function Notes() {
  const [code, setCode] = useState("{}");
  const [notes, setNotes] = useState("");
  return <>
    <CodeEditor label="Settings" value={code} onChange={setCode} language="json" />
    <MarkdownEditor label="Notes" value={notes} onChange={setNotes} />
  </>;
}
```

The code editor supports JSON, SQL and JavaScript without executing source text. The Markdown preview skips raw HTML and shows image descriptions without requesting remote images.

### CheckCard

```tsx
import { CheckCard } from "@fanoquench/ui/select";

export function StorageOptions() {
  return <CheckCard.Group label="Storage" name="storage" defaultValue="disk">
    <CheckCard value="disk" title="Local disk" description="Keep files on this device." />
    <CheckCard value="cloud" title="Cloud" subTitle="Recommended" />
  </CheckCard.Group>;
}
```

Use unique string values within a group. Use `value` and `onChange` for controlled selection. Set `multiple` for string arrays and read them with `FormData.getAll`. The compact `<CheckCard label="…" options={[{ id, label }]} />` shorthand remains available. A standalone card takes `checked` or `defaultChecked` and reports a boolean.

A cover replaces the body. Supply a title or `aria-label` for image choices. Put independent controls in `extra` or `actions`. Use `size` for density and `gridClassName` for custom columns. The default grid adapts to the available container width.

### Adaptive layout and extensions

Import `@fanoquench/ui/styles.css` once as shown above. The stylesheet has a side-effect-only declaration for strict TypeScript consumers. The package exposes ESM and declarations for both Bundler and NodeNext resolution.

`FanoQuenchUIProvider` already supplies the adaptive context. Pass its `adaptive` prop to control settings. Use `useAdaptiveLayout()` inside the provider for the measured layout. Auto mode uses viewport CSS pixels, with separate density adjustments for short screens. Avoid scaling the document or adding a second provider.

Use `ExtensionLayout` inside a height-bounded workspace or set `standalone` for a viewport-sized page. A detail route can pass `onBack` to show the localized return action. The host owns navigation, data, permissions and actions. Compose `PluginCatalog` with host-provided items or combine `ProTable`, `EntityReference`, `ChartPanel`, `Descriptions` and `DrawerForm` for record details. Demo routes and sample data stay outside the package.

### Server pages and details

Pass the requested page as `data` with the server's full `total` to skip local sorting and pagination. Reset the one-based page when changing filters. The host supplies the query, refresh action and column preferences.

```tsx
import { useState } from "react";
import { ProTable, tablePreference, type ProColumn, type ProTableProps } from "@fanoquench/ui/pro-table";
import { SessionClientTag } from "@fanoquench/ui/feedback";

type Session = { id: string; device: string };
const columns: ProColumn<Session>[] = [
  { id: "client", label: "终端", render: row => <SessionClientTag device={row.device} /> },
  { id: "id", label: "编号", value: row => row.id },
];
type PageProps = Pick<ProTableProps<Session>, "data" | "query" | "onQueryChange" |
  "loading" | "error" | "onRefresh" | "filtered" | "onReset"> & { total: number };

export function Sessions(props: PageProps) {
  const [preference, setPreference] = useState(() => tablePreference(columns));
  return <ProTable {...props} label="会话" columns={columns} getRowId={row => row.id}
    preference={preference} onPreferenceChange={setPreference} />;
}
```

For a master/detail editor, supply `selectedKey`, `onSelectionChange` and `master={select => …}` to MasterDetailLayout. After confirming any pending edits, call `select(key)` to open the detail pane on compact screens. Use stable record IDs, including when filters change. Use the form guard before closing a draft. Supply a visible label for Textarea, and pass an optional `label` to SessionClientTag to override the localized device name.

For a filtered table use QueryFilter with a stable applied `value`, a reset snapshot in `empty` and a render callback. Bind KeywordInput to `draft` and forward its submit event to `submit`. Bind FilterSelect to `draft` and `update`. Use `describe` to list removable filters. Keep the draft in the host with `draft` and `onDraftChange` if it must survive navigation.

Use `PageContainer scroll="panels"` with a bounded height and render NavListPanel in the master slot. Pass the current page in `items`, server count in `total`, and `query={{ search, page }}` with `onQueryChange`. Search edits request a draft query on page one. Use `onSearchSubmit` for explicit Enter or clear. The host decides when to fetch, clamp pages and select another record. Additional filter controls go into `filters`. Use a stable `selectedKey` and apply the selection only after the host's leave guard succeeds. Omit `total` for local filtering and pagination.

### Controlled drafts

Supply `values` and `onValuesChange` to keep drafts in the host. Use a unique `recordKey` for each editor session. Switching records aborts outstanding validation and signals the submit handler. The host keeps the current record and its saved baseline, including on failed submissions. Only the host installs navigation and unload guards.

```tsx
import { useId } from "react";
import { Button } from "@fanoquench/ui/button";
import { ProForm, FormField, type ControlledProFormProps } from "@fanoquench/ui/pro-form";

type Draft = { name: string };
type EditorProps = Omit<ControlledProFormProps<Draft>, "id" | "children" | "actions">;

export function Editor(props: EditorProps) {
  const id = useId();
  return <>
    <ProForm {...props} id={id}>
      {form => <FormField name="name" label="名称" required value={form.values.name}
        onChange={name => form.patch({ name })} />}
    </ProForm>
    <Button form={id} type="submit" pending={props.saving} disabled={props.submitDisabled}>保存</Button>
  </>;
}
```

Use an external footer as above, or provide `actions={form => …}` to render custom controls. No default buttons are inserted in controlled mode. The host can override `dirty`, set `saving`, supply `errors` and `message`, and handle `onRequestLeave` and `onReset`. Without an override, reset requests `initialValues` through `onValuesChange`. Set `submitDisabled` to block implicit submission too.

`validate` and `onSubmit` receive the current values and an AbortSignal. Return nothing for success or `{ fields, message }` for errors, synchronously or via a promise. Use field names matching the error keys. FormField reads the form state automatically. For a custom input, bind its value, invalid state and error text from the render callback. Use `formRef` and `onFocusCapture` to restore focus after a host-owned prompt.

### Controlled workspace

Use `layouts` for the five supported navigation modes. Supply `selectedKey`, `layout` and `collapsed` to AppShell. Return `true` from `onSelect` when the router handles the request, including while a leave prompt is pending. The host owns the URL and permission checks. Remove inaccessible destinations from both the groups and the open tabs when authorization changes.

Pass `<WorkspaceTabs {...workspace} onAction={handleAction} />` to the `tabs` slot. This includes the searchable TabSwitcher. The host should handle `fullscreen` and `refresh` itself. For other actions, `updateWorkspace(workspace, action)` computes a new `WorkspaceState` without mutating the original. Inspect `closeTargets(workspace.tabs, key, mode)` for dirty tabs before applying a close. Keep the current state and restore focus if the user cancels.

Set `showTabSwitcher={false}` or `showFullscreen={false}` on WorkspaceTabs when the host provides its own control. Each defaults to true. Give users another way to exit full screen when hiding that button.

Use `sidebarBrand` for the expanded sidebar and drawer, and `brand` for the top toolbar. The collapsed rail hides the sidebar brand. The toolbar exposes `data-slot="navigation-toolbar"` for host-specific spacing.

`NavigationLayoutPicker` measures its own container. It uses two rows of three and two buttons below 22rem and a single row at wider sizes. `OrganizationSwitcher` and `FavoriteMenus` take string keys. Keep the last confirmed selection until the host accepts a change. Set `pending` and `error` on the switcher while the request runs and if it fails.

For a remote ProTable, pass the server page in `data` and the full count in `total`. This prevents a second round of sorting and paging. The separate Pagination control uses one-based `page` and `totalPages`. Use PasswordInput with `autoComplete="new-password"` for new credentials and its default `current-password` for sign-in.

### Controlled confirmation

Mount one `<Toaster />` inside the provider. Keep the dialog mounted outside changing rows. Return the submission promise from `onConfirm`. A rejection keeps the dialog open. Handle errors inside the dialog and use a toast after success.

```tsx
import { useState } from "react";
import { AlertDialog } from "@fanoquench/ui/modal";
import { Banner, toast } from "@fanoquench/ui/feedback";

export function ConfirmRemoval({ open, setOpen, remove }: {
  open: boolean;
  setOpen: (open: boolean) => void;
  remove: () => Promise<void>;
}) {
  const [failed, setFailed] = useState(false);
  return <AlertDialog isOpen={open} title="Remove item?" cancelLabel="Cancel"
    confirmLabel="Remove" pendingLabel="Removing…"
    onOpenChange={next => { setFailed(false); setOpen(next); }}
    onConfirm={async () => { setFailed(false); await remove(); toast.success("Removed"); }}
    onConfirmError={() => setFailed(true)}>
    {failed && <Banner tone="error">Could not remove this item. Try again.</Banner>}
  </AlertDialog>;
}
```

For custom content, compose `Modal` with `ModalHeader`, `ModalBody` and `ModalFooter`. Pass `isOpen` and guard every close path in `onOpenChange`. During a save, set `isDismissable={false}`, `isKeyboardDismissDisabled`, hide the header close button and disable Cancel. Use `pending` on the submit Button. If the original trigger disappears, the host can focus a surviving control after the overlay exits. Respect focus already moved by the user or another dialog.

The original MIT copyright notice is in LICENSE. See NOTICE for the origin and dependencies.
