"use client";

import { useId, useRef, useState } from "react";
import { JsonViewer, LogDetail, Timeline } from "@/components/application/analytics/records";
import { DashboardMetrics } from "@/components/application/dashboard/overview";
import { ChartPanel, ChartState, DataBar, StatCard, StatGrid } from "@/components/application/analytics/presentation";
import { AreaChart, BarChart, LineChart, MixedChart } from "@/components/application/analytics/series";
import { HeatmapChart, PieChart, SankeyChart, ScatterChart, TreemapChart } from "@/components/application/analytics/distributions";
import { FileUpload } from "@/components/base/file-upload/file-upload";
import { UploadQueue, FileTypeIcon } from "@/components/base/file-upload/upload-queue";
import { FileGridCard, FileNameCell, FileAttachment, FileDetail } from "@/components/application/files/file-items";
import { FileBrowser, type FileEntry } from "@/components/application/files/file-browser";
import { FilePreview, ImageViewer, Watermark } from "@/components/application/files/preview";
import { AvatarCropper } from "@/components/application/files/avatar-cropper";
import { ImportDialog, type ImportRow } from "@/components/application/data-transfer/import-dialog";
import { ExportButton } from "@/components/application/data-transfer/export-button";
import { DetailPanel, EntityReference, RelationPanel } from "@/components/application/configuration/details";
import { SchemaForm } from "@/components/application/configuration/schema-form";
import { PolicyEditor } from "@/components/application/configuration/policy-editor";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { parseDate } from "@internationalized/date";
import { SettingsCard, SettingsFooter, SettingsLayout, SettingsSection, SettingRow, VersionInfo } from "@/components/application/configuration/settings";
import { Switch } from "@/components/base/switch/switch";
import { PasswordInput, PasswordStrength } from "@/components/base/input/password";
import { CaptchaInput } from "@/components/application/auth/captcha";
import { ExternalLogin } from "@/components/application/auth/external-login";
import { ChangePasswordForm, LoginForm } from "@/components/application/auth/security-forms";
import { SecretDisplay, SensitiveInput, SensitiveText, type SensitiveEdit } from "@/components/application/auth/sensitive";
import { SessionClientTag } from "@/components/base/feedback/session-client-tag";
import { SessionConflictDialog, SessionList } from "@/components/application/auth/sessions";
import { AppShell } from "@/components/application/workspace/app-shell";
import { WorkspaceTabs, TabSwitcher } from "@/components/application/workspace/workspace-tabs";
import { FavoriteMenus, OrganizationSwitcher, NavigationProgress } from "@/components/application/workspace/workspace-actions";
import { PreferenceDrawer, defaultWorkspacePreferences } from "@/components/application/workspace/preferences";
import { LockScreen } from "@/components/application/workspace/lock-screen";
import { updateWorkspace, navigationState, type NavigationState, type WorkspaceState } from "@/components/application/workspace/model";
import { RiCloudLine, RiHardDrive2Line, RiLockPasswordLine, RiMailLine, RiServerLine, RiBuildingLine, RiCalendarLine, RiCheckboxCircleLine, RiForbidLine, RiHomeLine, RiTeamLine } from "@remixicon/react";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { AsyncSelect, type AsyncOption } from "@/components/base/combobox/async-select";
import { DictTag } from "@/components/base/feedback/dict-tag";
import { IconPicker } from "@/components/base/icon-picker/icon-picker";
import { MultiTreeSelect, TreeSelect } from "@/components/base/tree-select/tree-select";
import { TreeTable } from "@/components/application/pro-table/tree-table";
import { Transfer, TreeTransfer } from "@/components/application/organization/transfer";
import { EntityPicker, UserPicker, DepartmentPicker, RolePicker } from "@/components/application/organization/entity-picker";
import { PermissionTree, PermissionPicker, DataScopePicker, type ScopeValue } from "@/components/application/organization/permissions";
import { UserDisplay, UserPreviewCard } from "@/components/application/organization/user-display";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, CheckCardGroup } from "@/components/base/check-card/check-card";
import { DateTimePicker } from "@/components/base/date-picker/date-time-picker";
import { TagInput } from "@/components/base/tag-input/tag-input";
import { Toaster, toast } from "@/components/base/toast/toast";
import { EditableTable } from "@/components/application/pro-table/editable-table";
import { Form, type FormGuard } from "@/components/application/pro-form/form";
import { FormField, FormGrid, FormList, FormSection } from "@/components/application/pro-form/fields";
import { DrawerForm, FormActions, ModalForm, ProForm } from "@/components/application/pro-form/pro-form";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { MasterDetailLayout } from "@/components/application/page-layout/master-detail-layout";
import { SplitPane } from "@/components/application/page-layout/split-pane";
import { NavListPanel } from "@/components/application/page-layout/nav-list-panel";
import { SectionNavigation } from "@/components/application/page-layout/section-navigation";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { ActionMenu } from "@/components/base/buttons/action-menu";
import { Banner, Empty, ErrorState, LoadingState, Result } from "@/components/base/feedback/feedback";
import { CopyButton, DateTimeText, Descriptions, EllipsisText, OverflowTagList, StatusTag } from "@/components/base/feedback/details";
import { AlertDialog } from "@/components/base/modal/modal";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { OverflowList } from "@/components/base/interactions/overflow-list";
import { TableActions } from "@/components/application/pro-table/controls";
import { VirtualTable } from "@/components/application/pro-table/virtual-table";
import { FilterSelect, KeywordInput, QueryFilter } from "@/components/application/query-filter/query-filter";

export const enterpriseSamples = {
  "json-viewer": [JsonViewer, {
    "Default": function Example() {
      const t = useTranslate();
      const [invalid, set] = useState(false);
      return <div className="grid min-w-0 grid-cols-1 gap-3"><Button variant="secondary" onClick={() => set(!invalid)}>{t("Invalid JSON")}</Button>
        <JsonViewer value={invalid ? "{ ... " : { id: 1001, items: [1, 2, 3], context: { token: "demo", enabled: true } }} maskKeys={invalid ? [] : ["token"]} />
      </div>;
    },
  }],
  "log-detail": [LogDetail, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      return <><Button onClick={() => show(true)}>{t("Log details")}</Button>
        <LogDetail isOpen={open} onOpenChange={show} title={t("Log details")} items={[{ label: t("Operator"), value: "U-101" }]}
          request={{ id: "EV-1001", token: "demo" }} response={{ status: 200 }} events={[
        { id: "first", title: t("Request received"), time: "10:23", type: "API", detail: "EV-1001" },
        { id: "last", title: t("Response sent"), time: "10:24", type: t("Successful"), detail: "235 ms" },
      ]} />
      </>;
    },
  }],
  "timeline": [Timeline, {
    "Default": function Example() {
      const t = useTranslate();
      return <Timeline events={[
        { id: "first", title: t("Request received"), time: "10:23", type: "API", detail: "EV-1001" },
        { id: "last", title: t("Response sent"), time: "10:24", type: t("Successful"), detail: "235 ms" },
      ]} />;
    },
  }],
  "stat-card": [StatCard, {
    "Default": function Example() {
      const t = useTranslate();
      const [count, set] = useState(24);
      return <StatCard metric={{ id: "count", label: t("Events"), value: count, delta: "+10%", deltaColor: "lime",
        onClick: () => set(n => n + 1), series: [5, 10, 8, 15, count] }} />;
    },
  }],
  "stat-grid": [StatGrid, {
    "Default": function Example() {
      const t = useTranslate();
      const [loading, set] = useState(false);
      return <div className="grid gap-3"><Button onClick={() => set(!loading)}>{t("Loading")}</Button>
        <StatGrid loading={loading} items={[{ id: "all", label: t("Events"), value: 120 },
          { id: "ok", label: t("Successful"), value: 110, tone: "emerald" },
          { id: "hidden", label: t("Failed"), value: 10, visible: false }]} /></div>;
    },
    "Compact": function Example() {
      const t = useTranslate();
      return <div className="@container">
        <DashboardMetrics compact items={[
          { id: "all", label: t("Events"), value: 120, caption: t("Last 7 days"), delta: "" },
          { id: "ok", label: t("Successful"), value: 110, tone: "emerald", caption: t("Last 7 days"), delta: "" },
          { id: "error", label: t("Failed"), value: 10, tone: "orange", caption: t("Last 7 days"), delta: "" },
          { id: "users", label: t("Users"), value: 17, tone: "purple", caption: t("Last 7 days"), delta: "" },
        ]} />
      </div>;
    },
  }],
  "chart-panel": [ChartPanel, {
    "Default": function Example() {
      const t = useTranslate();
      const [range, change] = useState("7");
      return <ChartPanel title={t("Event trends")} unit={t("Events")}
        range={{ value: range, onChange: change, options: [{ id: "7", label: t("Last 7 days") }, { id: "14", label: t("Last 14 days") }] }}>
        <DataBar value={range === "7" ? 40 : 86} /></ChartPanel>;
    },
  }],
  "line-chart": [LineChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <LineChart series={[{ id: "a", label: t("Successful") }, { id: "b", label: t("Failed") }]} points={[
        { label: "12/01", values: { a: 12, b: 4 } }, { label: "12/02", values: { a: 19, b: 11 } },
        { label: "12/03", values: { a: null, b: 7 } }, { label: "12/04", values: { a: 11, b: 3 } },
        { label: "12/05", values: { a: 24, b: 8 } },
      ]} />;
    },
  }],
  "area-chart": [AreaChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <AreaChart series={[{ id: "a", label: t("Successful") }, { id: "b", label: t("Failed") }]} points={[
        { label: "12/01", values: { a: 12, b: 4 } }, { label: "12/02", values: { a: 19, b: 11 } },
        { label: "12/03", values: { a: null, b: 7 } }, { label: "12/04", values: { a: 11, b: 3 } },
        { label: "12/05", values: { a: 24, b: 8 } },
      ]} />;
    },
  }],
  "bar-chart": [BarChart, {
    "Default": function Example() {
      const t = useTranslate();
      const [stacked, stack] = useState(false);
      const [horizontal, rotate] = useState(false);
      return <div className="grid min-w-0 grid-cols-1 gap-3"><div className="flex flex-wrap gap-2">
        <Button aria-pressed={stacked} onClick={() => stack(!stacked)}>{t("Stacked bars")}</Button>
        <Button aria-pressed={horizontal} onClick={() => rotate(!horizontal)}>{t("Horizontal bars")}</Button>
      </div><BarChart stacked={stacked} horizontal={horizontal} series={[{ id: "a", label: t("Successful") }, { id: "b", label: t("Failed") }]} points={[
        { label: "12/01", values: { a: 12, b: 4 } }, { label: "12/02", values: { a: 19, b: 11 } },
        { label: "12/03", values: { a: null, b: 7 } }, { label: "12/04", values: { a: 11, b: 3 } },
        { label: "12/05", values: { a: 24, b: 8 } },
      ]} /></div>;
    },
  }],
  "pie-chart": [PieChart, {
    "Default": function Example() {
      const t = useTranslate();
      const [donut, toggle] = useState(true);
      const [zero, clear] = useState(false);
      return <div className="grid gap-3"><div className="flex flex-wrap gap-2">
        <Button onClick={() => toggle(!donut)}>{t(donut ? "Pie chart" : "Donut chart")}</Button>
        <Button variant="secondary" onClick={() => clear(!zero)}>{t("Zero total")}</Button>
      </div><PieChart donut={donut} items={[{ id: "a", label: t("Successful"), value: zero ? 0 : 72 },
        { id: "b", label: t("Failed"), value: zero ? 0 : 28 }]} /></div>;
    },
  }],
  "heatmap-chart": [HeatmapChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <HeatmapChart columns={["08", "12", "16", "20"]} rows={[
        { label: t("Login logs"), values: [0, 16, null, 4] }, { label: t("Operation logs"), values: [4, 10, 8, 0] },
      ]} />;
    },
  }],
  "scatter-chart": [ScatterChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <ScatterChart xLabel={t("Events")} yLabel={t("Duration")} points={[
        { label: "A", x: 9, y: -4, size: 23 }, { label: "B", x: 4, y: 20, size: 42 }, { label: "C", x: 0, y: 5 },
      ]} />;
    },
  }],
  "sankey-chart": [SankeyChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <SankeyChart nodes={[{ id: "root", label: t("Events") }, { id: "a", label: "API" }, { id: "b", label: "API" }]}
        links={[{ source: "root", target: "a", value: 52 }, { source: "root", target: "b", value: 28 }]} />;
    },
  }],
  "treemap-chart": [TreemapChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <TreemapChart nodes={[{ label: t("Files"), children: [
        { label: t("Images"), value: 82 }, { label: "PDF", value: 12 }, { label: "TXT", value: 1 },
      ] }, { label: t("Other"), value: 32 }]} />;
    },
  }],
  "mixed-chart": [MixedChart, {
    "Default": function Example() {
      const t = useTranslate();
      return <MixedChart bars={{ id: "a", label: t("Events") }} line={{ id: "b", label: t("Duration"), unit: "ms" }} points={[
        { label: "12/01", values: { a: 12, b: 4 } }, { label: "12/02", values: { a: 19, b: 11 } },
        { label: "12/03", values: { a: null, b: 7 } }, { label: "12/04", values: { a: 11, b: 3 } },
        { label: "12/05", values: { a: 24, b: 8 } },
      ]} />;
    },
  }],
  "data-bar": [DataBar, {
    "Default": function Example() {
      return <DataBar value={720} min={0} max={1000} format={value => value + " ms"} />;
    },
  }],
  "chart-state": [ChartState, {
    "Default": function Example() {
      const t = useTranslate();
      const [error, set] = useState(true);
      return <ChartState error={error ? t("Chart could not load") : undefined} onRetry={() => set(false)} summary={t("Successful")}>
        <DataBar value={72} />
      </ChartState>;
    },
  }],
  "upload-queue": [UploadQueue, {
    "Default": function Example() {
      const t = useTranslate();
      const [fail, simulate] = useState(true);
      return <div className="grid min-w-0 grid-cols-1 gap-3">
        <Button variant="secondary" onClick={() => simulate(true)} disabled={fail}>{t("Fail next upload")}</Button>
        <FileUpload multiple allowedExtensions={["txt", "png"]} upload={async (file, { onProgress, signal }) => {
          for (let i = 1; i <= 8; i++) {
            await new Promise(resolve => setTimeout(resolve, 250));
            signal.throwIfAborted();
            onProgress(i * 12);
          }
          if (fail) { simulate(false); throw new Error(); }
          return { id: crypto.randomUUID(), name: file.name, kind: "other", size: file.size };
        }} />
      </div>;
    },
  }],
  "file-attachment": [FileAttachment, {
    "Default": function Example() {
      const [files, set] = useState<FileEntry[]>([{ id: "1", kind: "image", name: "FanoQuench UI.svg", url: "/brand/fanoquench-ui.svg" }]);
      return <FileAttachment files={files} onRemove={() => set([])} onDownload={file => {
        const link = document.createElement("a");
        link.href = file.url!;
        link.download = file.name;
        link.click();
      }} />;
    },
  }],
  "file-type-icon": [FileTypeIcon, {
    "Default": () => <div className="flex flex-wrap gap-4">
      {[".jpg", ".pdf", ".csv", ".txt", ".zip", ".mp3", ".mp4", ".bin"].map(name =>
        <div key={name} className="grid justify-items-center gap-1 text-body-2-regular text-text-secondary">
          <FileTypeIcon name={name} />{name}
        </div>)}
    </div>,
  }],
  "file-name-cell": [FileNameCell, {
    "Default": function Example() {
      const [open, show] = useState(false);
      const file: FileEntry = { id: "1", name: "FanoQuench UI-file-library-example.txt", kind: "text", text: "FanoQuench UI", size: 13 };
      return <><FileNameCell file={file} onPreview={() => show(true)} />
        <FilePreview file={open ? file : undefined} onClose={() => show(false)} /></>;
    },
  }],
  "file-grid-card": [FileGridCard, {
    "Default": function Example() {
      const [selected, select] = useState(false);
      const [open, show] = useState(false);
      const file: FileEntry = { id: "1", name: "FanoQuench UI.svg", kind: "image", url: "/brand/fanoquench-ui.svg" };
      return <div className="max-w-64"><FileGridCard file={file} selected={selected} onSelect={select} onDetail={() => show(true)} />
        <FileDetail file={open ? file : undefined} onClose={() => show(false)} /></div>;
    },
  }],
  "file-browser": [FileBrowser, {
    "Default": function Example() {
      const t = useTranslate();
      const [file, set] = useState<FileEntry>();
      return <><FileBrowser files={[
        { id: "assets", name: t("Design assets"), kind: "folder" },
        { id: "logo", name: "FanoQuench UI.svg", kind: "image", parentId: "assets", url: "/brand/fanoquench-ui.svg" },
        { id: "brief", name: t("Project brief") + ".txt", kind: "text", text: "FanoQuench UI", size: 13 },
      ]} onPreview={set} /><FilePreview file={file} onClose={() => set(undefined)} /></>;
    },
    "Empty": function EmptyFolder() {
      const t = useTranslate();
      const [added, setAdded] = useState(false);
      return <FileBrowser hideSearch files={added ? [{ id: "brief", name: t("Project brief") + ".txt", kind: "text" }] : []}
        emptyState={{ title: t("No data yet"), action: <Button size="small" onClick={() => setAdded(true)}>{t("New file")}</Button> }}
        onRemove={() => setAdded(false)} />;
    },
  }],
  "file-preview": [FilePreview, {
    "Default": function Example() {
      const t = useTranslate();
      const [file, set] = useState<FileEntry>();
      return <div className="flex flex-wrap gap-2">
        <Button onClick={() => set({ id: "1", name: "FanoQuench UI.txt", kind: "text", text: "FanoQuench UI" })}>{t("Preview")}</Button>
        <Button variant="secondary" onClick={() => set({ id: "2", name: "FanoQuench UI.pdf", kind: "pdf", expired: true })}>{t("File access expired")}</Button>
        <FilePreview file={file} watermark="FanoQuench UI" onClose={() => set(undefined)} />
      </div>;
    },
  }],
  "image-viewer": [ImageViewer, {
    "Default": () => <ImageViewer images={[
      { id: "1", name: "01.webp", kind: "image", url: "/carousel/sunrise.webp" },
      { id: "2", name: "02.webp", kind: "image", url: "/carousel/floral.webp" },
    ]} />,
  }],
  "file-detail": [FileDetail, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      return <><Button onClick={() => show(true)}>{t("File details")}</Button>
        <FileDetail file={open ? { id: "1", name: "FanoQuench UI.txt", kind: "text", owner: "FanoQuench UI", size: 7 } : undefined}
          relations={t("Design assets")} onClose={() => show(false)} /></>;
    },
  }],
  "watermark": [Watermark, {
    "Default": function Example() {
      const t = useTranslate();
      return <Watermark text={t("Internal use")}><div className="grid min-h-48 place-items-center rounded-2xl bg-background-secondary-default text-title-2-medium text-text-primary">FanoQuench UI</div></Watermark>;
    },
  }],
  "avatar-cropper": [AvatarCropper, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      const [size, save] = useState(0);
      return <div className="flex flex-wrap items-center gap-2"><Button onClick={() => show(true)}>{t("Crop avatar")}</Button>
        {size > 0 && <output>PNG · {size} B</output>}
        <AvatarCropper src="/carousel/sunrise.webp" isOpen={open} onOpenChange={show} onSave={blob => save(blob.size)} />
      </div>;
    },
  }],
  "import-dialog": [ImportDialog, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      const [names, save] = useState<string[]>([]);
      const [template] = useState(() => ({ name: "names.txt", blob: new Blob(["Lin\nKim\n"], { type: "text/plain" }) }));
      return <div className="grid min-w-0 grid-cols-1 justify-items-start gap-3">
        <Button onClick={() => show(true)}>{t("Import")}</Button>
        <output className="wrap-anywhere">{names.join(" · ")}</output>
        <ImportDialog<{ rows: ImportRow[]; next: string[] }> isOpen={open} onOpenChange={show} extensions={["txt"]} template={template}
          description={t("One sample name per line, up to 50 lines.")}
          strategies={[{ id: "skip", label: t("Skip duplicates") }, { id: "reject", label: t("Reject duplicates") }]}
          onPreview={async ({ file, strategy }) => {
            const lines = (await file.text()).trim().split(/\r?\n/);
            if (lines.length > 50) return { error: "One sample name per line, up to 50 lines." };
            const seen = new Set(names);
            const rows = lines.map((line, index): ImportRow => {
              const label = line.trim();
              const duplicate = seen.has(label);
              seen.add(label);
              return { row: index + 1, label, status: !label ? "error" : !duplicate ? "create" :
                strategy === "skip" ? "skip" : "error" };
            });
            return { rows, payload: { rows, next: [...seen] } };
          }}
          onCommit={async plan => { save(plan.next); return plan.rows; }} />
      </div>;
    },
  }],
  "export-button": [ExportButton, {
    "Default": function Example() {
      const t = useTranslate();
      const [fail, simulate] = useState(false);
      return <ExportButton formats={[{ id: "json", label: "JSON" }, { id: "txt", label: "TXT" }]}
        scope={t("Sample names")} notice={t("Only display names are included.")}
        onExport={async (format, signal) => {
          await new Promise(resolve => setTimeout(resolve, 500));
          signal.throwIfAborted();
          if (fail) { simulate(false); throw new Error(); }
          const names = ["Lin", "Kim"];
          const text = format === "json" ? JSON.stringify(names) : names.join("\n");
          return { name: "names." + format, blob: new Blob([text], { type: format === "json" ? "application/json" : "text/plain" }) };
        }}>
        <Checkbox isSelected={fail} onChange={simulate}>{t("Fail next export")}</Checkbox>
      </ExportButton>;
    },
  }],
  "schema-form": [SchemaForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [saved, setSaved] = useState(false);
      return <div className="grid w-full max-w-xl grid-cols-1 gap-3">
        <SchemaForm label={t("Workspace defaults")} initialValues={{ name: "FanoQuench UI", size: 25, enabled: true }}
          fields={[
            { type: "string", name: "name", label: t("Workspace name"), required: true },
            { type: "number", name: "size", label: t("Rows per page"), min: 1, max: 100 },
            { type: "boolean", name: "enabled", label: t("Email notifications") },
          ]} onSubmit={() => {}} onSaved={() => setSaved(true)} />
        {saved && <Banner tone="success">{t("Configuration saved")}</Banner>}
      </div>;
    },
  }],
  "detail-panel": [DetailPanel, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      const [error, fail] = useState(false);
      return <div className="flex flex-wrap items-center gap-3">
        <Checkbox isSelected={error} onChange={fail}>{t("Fail next load")}</Checkbox>
        <Button onClick={() => setOpen(true)}>{t("Record details")}</Button>
        <DetailPanel presentation="modal" isOpen={open} onOpenChange={setOpen} title={t("Record details")}
          error={error ? t("Unable to load this record.") : undefined} onRetry={() => fail(false)}
          groups={[{ title: t("Module details"), items: [{ label: t("Module"), value: t("System settings") }] }]} />
      </div>;
    },
  }],
  "entity-reference": [EntityReference, {
    "Default": function Example() {
      const t = useTranslate();
      const [id, navigate] = useState("");
      return <div className="grid gap-2">
        <EntityReference entity={{ id: "team-01", label: t("Engineering") }} onNavigate={navigate} />
        <EntityReference entity={{ id: "hidden", label: "", restricted: true }} onNavigate={navigate} />
        {id && <output>{t("Record ID")} · <bdi dir="ltr">{id}</bdi></output>}
      </div>;
    },
  }],
  "relation-panel": [RelationPanel, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="w-full max-w-md">
        <RelationPanel recordKey="sample" label={t("Related records")}
          groups={[{ id: "teams", label: t("Teams") }, { id: "none", label: t("Exceptions") }]}
          load={async group => group === "teams" ? [{ id: "1", label: "Engineering" }] : []}
          format={item => ({ ...item, label: t(item.label) })} />
      </div>;
    },
  }],
  "settings-layout": [SettingsLayout, {
    "Profile": function Example() {
      const t = useTranslate();
      const id = useId();
      const [name, save] = useState("Alex");
      return <div className="h-80 w-full min-w-0">
        <SettingsLayout label={t("Settings")} selectedKey="profile" onSelectionChange={() => {}}
          modules={[{ id: "profile", title: t("Profile") }]}>
          <Form id={id} label={t("Profile")} initialValues={{ name }} onSubmit={() => {}} onSaved={row => save(row.name)}>
            {form => <>
              <FormField name="name" label={t("Full name")} required value={form.values.name}
                onChange={name => form.patch({ name })} />
              <SettingsFooter>
                <Button variant="secondary" disabled={!form.dirty || form.busy} onClick={form.reset}>{t("Reset")}</Button>
                <Button form={id} type="submit" disabled={!form.dirty} pending={form.busy}>{t("Save")}</Button>
              </SettingsFooter>
            </>}
          </Form>
        </SettingsLayout>
      </div>;
    },
    "Default": function Example() {
      const t = useTranslate();
      const [active, select] = useState("system");
      return <div className="h-80 w-full min-w-0">
        <SettingsLayout label={t("Settings")} selectedKey={active} onSelectionChange={select} modules={[
          { id: "system", title: t("System settings") }, { id: "about", title: t("About") },
        ]}>{t(active === "about" ? "Version and release notes" : "Language, lists and notifications")}</SettingsLayout>
      </div>;
    },
  }],
  "settings-section": [SettingsSection, {
    "Default": function Example() {
      const t = useTranslate();
      const [enabled, enable] = useState(true);
      return <div className="w-full max-w-lg">
        <SettingsSection title={t("System settings")} grouped action={
          <Button variant="secondary" size="small" onClick={() => enable(true)}>{t("Reset")}</Button>}>
          <SettingRow label={t("Email notifications")} description={t("Notify administrators about changes.")}>
            <Switch aria-label={t("Email notifications")} isSelected={enabled} onChange={enable} />
          </SettingRow>
        </SettingsSection>
      </div>;
    },
  }],
  "setting-row": [SettingRow, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="w-full max-w-lg">
        <SettingRow label={t("Release channel")} description={t("Current workspace")} readOnly readOnlyValue={t("Preview")} />
      </div>;
    },
  }],
  "settings-card": [SettingsCard, {
    "Default": function Example() {
      const t = useTranslate();
      const [selected, setSelected] = useState("");
      return <div className="grid w-full max-w-sm grid-cols-1 gap-2">
        <SettingsCard item={{ id: "system", title: t("System settings"), description: t("Language, lists and notifications") }}
          selected={selected === "system"} onSelect={setSelected} />
        <SettingsCard item={{ id: "cluster", title: t("Cluster settings"), unavailableReason: t("Unavailable in this environment") }}
          onSelect={setSelected} />
      </div>;
    },
  }],
  "policy-editor": [PolicyEditor, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState<Record<string, string>>({});
      return <div className="w-full max-w-xl">
        <PolicyEditor label={t("Session policies")} value={value} onChange={change} rules={[
          { id: "idle", label: t("Idle sign-out"), defaultValue: "off", inheritedValue: "on",
            options: [{ id: "on", label: t("Enabled") }, { id: "off", label: t("Disabled") }] },
        ]} />
      </div>;
    },
  }],
  "version-info": [VersionInfo, {
    "Default": function Example() {
      const t = useTranslate();
      const [checked, check] = useState(false);
      return <VersionInfo version="v1.4.0" status={t(checked ? "Demo version is up to date" : "Demo build")}
        onCheck={() => check(true)} releaseNotes={t("This version adds policy inheritance and related records.")} />;
    },
  }],
  "password-input": [PasswordInput, {
    "Default": function Example() {
      const t = useTranslate();
      return <PasswordInput label={t("Password")} autoComplete="off" hint={t("Test made-up text only. Nothing is saved.")} />;
    },
  }],
  "password-strength": [PasswordStrength, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState("");
      return <div className="grid w-full max-w-sm grid-cols-1 gap-3">
        <PasswordInput label={t("Sample password")} autoComplete="off" value={value} onChange={change} />
        <PasswordStrength value={value} rules={[
          { id: "length", label: t("12 characters"), test: text => text.length >= 12 },
          { id: "number", label: t("Number"), test: text => /\d/.test(text) },
        ]} />
      </div>;
    },
  }],
  "sensitive-text": [SensitiveText, {
    "Default": function Example() {
      const t = useTranslate();
      const [visible, show] = useState(false);
      const [deny, restrict] = useState(false);
      return <div className="grid min-w-0 gap-3">
        <SensitiveText resourceKey="sample" masked="de••@example.com" visible={visible} onVisibleChange={show}
          canView onReveal={async () => deny ? null : "demo@example.com"} />
        <Checkbox isSelected={deny} onChange={value => { show(false); restrict(value); }}>{t("Deny reveal requests")}</Checkbox>
      </div>;
    },
  }],
  "sensitive-input": [SensitiveInput, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState<SensitiveEdit>({ action: "keep" });
      return <SensitiveInput label={t("Integration secret")} masked="••••••••" value={value} onChange={change} />;
    },
  }],
  "secret-display": [SecretDisplay, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, toggle] = useState(true);
      const [visible, show] = useState(false);
      return open ? <SecretDisplay isOpen resourceKey="sample" visible={visible} label={t("Sample API key")}
        masked="demo_••••" onVisibleChange={show} canView canCopy onReveal={async () => "demo_example_only"}
        onClose={() => toggle(false)} /> : <Button onClick={() => toggle(true)}>{t("Open sample key")}</Button>;
    },
  }],
  "session-client-tag": [SessionClientTag, {
    "Default": function Example() {
      const t = useTranslate();
      return <div aria-label={t("Devices")} className="flex flex-wrap gap-4">
        <SessionClientTag device="web" os="Linux" browser="Firefox" />
        <SessionClientTag device="Desktop" os="Windows" browser="Edge" />
        <SessionClientTag device="Mobile" os="iOS" browser="Safari" />
        <SessionClientTag />
      </div>;
    },
  }],
  "login-form": [LoginForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [done, complete] = useState(false);
      return <div className="grid w-full max-w-sm grid-cols-1 gap-3">
        <p>{t("Demo credentials")} · <bdi dir="ltr">demo@example.com / Demo-1234</bdi></p>
        <LoginForm defaultAccount="demo@example.com" onSubmit={async values => {
          complete(false);
          if (values.account !== "demo@example.com" || values.password !== "Demo-1234") return { error: t("Use the demo account and password.") };
        }} onSuccess={() => complete(true)} />
        {done && <Banner tone="success">{t("Demo sign-in completed")}</Banner>}
      </div>;
    },
  }],
  "captcha-input": [CaptchaInput, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState("");
      const [code, refresh] = useState("2468");
      return <CaptchaInput id={code} description={t("Sample code") + " " + code} content={<bdi dir="ltr">{code}</bdi>}
        value={value} onChange={change} onRefresh={() => refresh(code === "2468" ? "6319" : "2468")} />;
    },
  }],
  "external-login": [ExternalLogin, {
    "Default": function Example() {
      const t = useTranslate();
      const [done, complete] = useState(false);
      return <div className="grid min-w-0 gap-3">
        <ExternalLogin providers={[{ id: "company", label: t("Company sign-in"), icon: RiBuildingLine }]}
          onStart={async () => { complete(false); await new Promise(resolve => setTimeout(resolve, 1600)); }}
          onSuccess={() => complete(true)} />
        {done && <Banner tone="success">{t("External sign-in completed")}</Banner>}
      </div>;
    },
  }],
  "session-conflict-dialog": [SessionConflictDialog, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      return <>
        <Button onClick={() => show(true)}>{t("Session conflict")}</Button>
        <SessionConflictDialog isOpen={open} session={{ id: "demo", device: "Desktop", os: "Windows", browser: "Edge" }}
          options={[{ id: "end", label: t("Sign out the previous device") }, { id: "keep", label: t("Keep both sessions") }]}
          onConfirm={async () => {}} onCancel={() => show(false)} onResolved={() => show(false)} />
      </>;
    },
  }],
  "session-list": [SessionList, {
    "Default": function Example() {
      const t = useTranslate();
      const [active, change] = useState(true);
      return <div className="w-full max-w-md">
        <SessionList sessions={[{ id: "01", device: "Desktop", current: true },
          ...(active ? [{ id: "02", device: "Tablet", browser: "Chrome" }] : [])]}
          onSignOut={async () => change(false)} />
        {!active && <Button size="small" onClick={() => change(true)}>{t("Restore devices")}</Button>}
      </div>;
    },
  }],
  "change-password-form": [ChangePasswordForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [done, complete] = useState(false);
      return <div className="grid w-full max-w-sm grid-cols-1 gap-3">
        <p>{t("Test made-up text only. Nothing is saved.")}</p>
        <ChangePasswordForm rules={[{ id: "length", label: t("12 characters"), test: text => text.length >= 12 }]}
          onSubmit={async () => {}} onSuccess={() => complete(true)} />
        {done && <Banner tone="success">{t("Demo complete. Password fields cleared.")}</Banner>}
      </div>;
    },
  }],
  "app-shell": [AppShell, {
    "Default": function Example() {
      const t = useTranslate();
      const [key, select] = useState("users");
      return <AppShell className="h-96 w-full" brand={<strong>{t("Global workspace")}</strong>}
        groups={[{ key: "team", label: t("Organization"), icon: RiBuildingLine, items: [
          { key: "users", label: t("User management"), icon: RiTeamLine },
          { key: "departments", label: t("Department management"), icon: RiBuildingLine },
        ] }]} selectedKey={key} onSelect={item => select(item.key)}>
        {page => <h2 className="text-title-3-semibold">{page?.label}</h2>}
      </AppShell>;
    },
  }],
  "workspace-tabs": [WorkspaceTabs, {
    "Default": function Example() {
      const t = useTranslate();
      const initial = { active: "users", tabs: [
        { key: "users", label: t("User management"), pinned: true },
        { key: "roles", label: t("Role management") }, { key: "menus", label: t("Menu management") },
      ] };
      const [state, set] = useState<WorkspaceState>(initial);
      const [fullscreen, expand] = useState(false);
      const [count, refresh] = useState(0);
      return <div className={fullscreen ? "fixed inset-0 z-50 bg-background-full p-4" : "w-full min-w-0"}>
        <WorkspaceTabs {...state} fullscreen={fullscreen} onAction={action => {
          if (action.type === "fullscreen") expand(!fullscreen);
          else if (action.type === "refresh") refresh(count + 1);
          else set(updateWorkspace(state, action));
        }} />
        <div className="flex flex-wrap items-center gap-3 p-3">
          <Button size="small" variant="secondary" onClick={() => { set(initial); expand(false); refresh(0); }}>{t("Reset")}</Button>
          <span role="status">{t("Refresh page")} · {count}</span>
        </div>
      </div>;
    },
  }],
  "tab-switcher": [TabSwitcher, {
    "Default": function Example() {
      const t = useTranslate();
      const [active, select] = useState("users");
      const tabs = [{ key: "users", label: t("User management") }, { key: "roles", label: t("Role management") }];
      return <div className="flex items-center gap-2"><TabSwitcher tabs={tabs} active={active} onSelect={select} />
        {tabs.find(tab => tab.key === active)?.label}</div>;
    },
  }],
  "favorite-menus": [FavoriteMenus, {
    "Default": function Example() {
      const t = useTranslate();
      const [items, change] = useState(["roles", "hidden"]);
      const [active, select] = useState("users");
      const pages = [{ key: "users", label: t("User management") }, { key: "roles", label: t("Role management") }];
      return <div className="flex items-center gap-2"><FavoriteMenus items={pages} value={items} active={active}
        onChange={change} onSelect={select} />{pages.find(page => page.key === active)?.label}</div>;
    },
  }],
  "organization-switcher": [OrganizationSwitcher, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState("studio");
      return <OrganizationSwitcher value={value} onChange={change} organizations={[
        { key: "studio", label: t("Design studio") }, { key: "field", label: t("Field office") },
        { key: "offline", label: t("Offline office"), disabled: true },
      ]} />;
    },
  }],
  "navigation-progress": [NavigationProgress, {
    "Default": function Example() {
      const t = useTranslate();
      const [state, report] = useState<NavigationState>({ id: 1, status: "loading" });
      return <div className="grid w-full min-w-0 grid-cols-1 gap-3">
        <NavigationProgress state={state} />
        <div className="flex flex-wrap gap-2">
          <Button size="small" onClick={() => report(navigationState(state, { id: state.id + 1, status: "loading" }))}>{t("Start")}</Button>
          <Button size="small" variant="secondary" onClick={() => report(navigationState(state, { ...state, status: "done" }))}>{t("Done")}</Button>
          <Button size="small" variant="secondary" onClick={() => report(navigationState(state, { ...state, status: "failed" }))}>{t("Failed")}</Button>
        </div>
      </div>;
    },
  }],
  "preference-drawer": [PreferenceDrawer, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      const [value, preview] = useState(defaultWorkspacePreferences);
      return <>
        <Button size={value.density === "compact" ? "small" : "medium"} onClick={() => show(true)}>{t("Workspace preferences")}</Button>
        <PreferenceDrawer isOpen={open} onOpenChange={show} value={value} onPreview={preview} onSave={preview} />
      </>;
    },
  }],
  "lock-screen": [LockScreen, {
    "Default": function Example() {
      const t = useTranslate();
      const [locked, lock] = useState(false);
      return <>
        <Button onClick={() => lock(true)}>{t("Lock workspace")}</Button>
        <LockScreen locked={locked} hint={t("Demo unlock code: 2468")} onUnlock={async code => code === "2468"} onUnlocked={() => lock(false)} />
      </>;
    },
  }],
  "transfer": [Transfer, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["b"]);
      return <Transfer label={t("Members")} items={[
        { id: "a", label: t("Zhang Wei"), groupId: "eng" }, { id: "b", label: t("Lin Yu"), groupId: "design" },
        { id: "c", label: t("Alex Chen"), groupId: "eng", disabled: true, disabledReason: t("Deactivated") },
        { id: "d", label: t("Robin Jones"), groupId: "design" },
      ]} value={ids} onChange={setIds} />;
    },
  }],
  "tree-transfer": [TreeTransfer, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["b"]);
      return <TreeTransfer label={t("Members")} value={ids} onChange={setIds} groups={[
        { id: "eng", label: t("Engineering") }, { id: "design", label: t("Design") },
      ]} items={[
        { id: "a", label: t("Zhang Wei"), groupId: "eng" }, { id: "b", label: t("Lin Yu"), groupId: "design" },
        { id: "c", label: t("Alex Chen"), groupId: "eng", disabled: true, disabledReason: t("Deactivated") },
        { id: "d", label: t("Robin Jones"), groupId: "design" },
      ]} />;
    },
  }],
  "entity-picker": [EntityPicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["product", "legacy"]);
      return <EntityPicker multiple label={t("Department")} items={[
        { code: "product", title: t("Product team") }, { code: "design", title: t("Design") },
      ]} getKey={row => row.code} getLabel={row => row.title} value={ids} onChange={setIds}
        renderItem={row => <span>{row.title} · <bdi dir="ltr">{row.code}</bdi></span>} />;
    },
  }],
  "user-picker": [UserPicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["lin"]);
      return <div className="grid min-w-0 grid-cols-1 gap-2">
        <UserPicker multiple label={t("Users")} value={ids} onChange={setIds} users={[
        { id: "u1", name: t("Zhang Wei"), department: t("Engineering"), account: "wei@example.com" },
        { id: "lin", name: t("Lin Yu"), department: t("Design"), account: "lin@example.com" },
        { id: "alex", name: t("Alex Chen"), department: t("Product team"), account: "alex@example.com", disabled: true },
      ]}
          match={(user, term) => user.account === "wei@example.com" && "zhangwei".includes(term.toLowerCase())} />
        <p className="text-caption-1-regular text-text-secondary">{t("Type zhang to find the example user.")}</p>
      </div>;
    },
  }],
  "department-picker": [DepartmentPicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["web"]);
      return <DepartmentPicker multiple label={t("Department access")} rootKeys={["eng"]} nodes={[
        { id: "hq", label: t("Head office") }, { id: "eng", label: t("Engineering"), parentId: "hq" },
        { id: "web", label: t("Frontend team"), parentId: "eng" },
        { id: "qa", label: t("Quality assurance"), parentId: "eng", disabled: true },
        { id: "ops", label: t("Operations team") },
      ]}
        value={ids} onChange={setIds} />;
    },
  }],
  "role-picker": [RolePicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [id, setId] = useState<string | null>("lead");
      const [ids, setIds] = useState(["member", "locked"]);
      const roles = [{ id: "lead", label: t("Project lead") }, { id: "member", label: t("Member") },
        { id: "locked", label: t("System role"), disabled: true }];
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <RolePicker label={t("Single role")} roles={roles} value={id} onChange={setId} />
        <RolePicker multiple label={t("Assigned roles")} roles={roles} value={ids} onChange={setIds} />
        <RolePicker multiple isReadOnly label={t("Read-only roles")} roles={roles} value={ids} onChange={setIds} />
      </div>;
    },
  }],
  "permission-tree": [PermissionTree, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["edit"]);
      const [readOnly, setReadOnly] = useState(false);
      const [cascade, setCascade] = useState(true);
      return <div className="grid min-w-0 grid-cols-1 gap-3">
        <div className="flex flex-wrap gap-3">
          <Checkbox isSelected={readOnly} onChange={setReadOnly}>{t("Read only")}</Checkbox>
          <Checkbox isSelected={cascade} onChange={setCascade}>{t("Apply to descendants")}</Checkbox>
        </div>
        <PermissionTree label={t("Menu permissions")} value={ids} onChange={setIds} cascade={cascade} isReadOnly={readOnly}
          nodes={[
            { id: "users", label: t("User management") },
            { id: "edit", parentId: "users", label: t("Edit user") },
            { id: "add", parentId: "users", label: t("Add user") },
            { id: "audit", label: t("Audit logs"), disabled: true, disabledReason: t("Not grantable") },
          ]} />
        <p className="wrap-anywhere text-body-2-regular text-text-secondary">{t("Selected keys")} · <bdi dir="ltr">{ids.join(", ") || "—"}</bdi></p>
      </div>;
    },
  }],
  "permission-picker": [PermissionPicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [ids, setIds] = useState(["view"]);
      return <PermissionPicker label={t("Action permissions")} value={ids} onChange={setIds} groups={[
        { id: "reports", label: t("Reports"), items: [
          { id: "view", label: t("View reports") }, { id: "export", label: t("Export reports") },
        ] },
        { id: "audit", label: t("Audit logs"), items: [
          { id: "logs", label: t("Export audit logs"), disabled: true, disabledReason: t("Not grantable") },
        ] },
      ]} />;
    },
  }],
  "data-scope-picker": [DataScopePicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [scope, setScope] = useState<ScopeValue>(null);
      return <DataScopePicker label={t("Data scope")} value={scope} onChange={setScope} options={[
        { id: "inherit", label: t("Inherit from parent") }, { id: "own", label: t("Own records") },
        { id: "custom", label: t("Specific departments"), chooseDepartments: true },
      ]} nodes={[
        { id: "hq", label: t("Head office") }, { id: "eng", label: t("Engineering"), parentId: "hq" },
        { id: "web", label: t("Frontend team"), parentId: "eng" },
        { id: "qa", label: t("Quality assurance"), parentId: "eng", disabled: true },
        { id: "ops", label: t("Operations team") },
      ]} />;
    },
  }],
  "user-display": [UserDisplay, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <UserDisplay user={{ name: t("John Clarkson"), photo: "/avatars/john-clarkson.webp", department: t("Design"), account: "john@example.com" }} />
        <UserDisplay user={{ name: t("Zhang Wei"), department: t("Engineering") }} />
        <UserDisplay user={{ account: "lin@example.com" }} />
        <UserDisplay user={{}} />
      </div>;
    },
  }],
  "user-preview-card": [UserPreviewCard, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      const [loading, setLoading] = useState(false);
      return <div className="grid min-w-0 grid-cols-1 gap-3">
        <Checkbox isSelected={loading} onChange={setLoading}>{t("Loading…")}</Checkbox>
        <UserPreviewCard user={{ name: t("Zhang Wei"), account: "wei@example.com", department: t("Engineering") }}
          isOpen={open} onOpenChange={setOpen} loading={loading}>{t("Project lead")}</UserPreviewCard>
      </div>;
    },
  }],
  "tree-table": [TreeTable, {
    "Default": function Example() {
      const t = useTranslate();
      const [expanded, change] = useState(["hq", "eng"]);
      const nodes = [
        { id: "hq", label: t("Head office"), manager: t("Mertcan") },
        { id: "eng", label: t("Engineering"), parentId: "hq", manager: t("John Clarkson") },
        { id: "web", label: t("Frontend team"), parentId: "eng", manager: t("Robin Jones") },
        { id: "ops", label: t("Operations team"), parentId: "hq", manager: t("Alex Chen") },
      ];
      return <TreeTable responsive label={t("Departments")} nodes={nodes} expandedKeys={expanded} onExpandedChange={change}
        columns={[{ id: "manager", label: t("Department manager"), value: row => row.manager }]} />;
    },
  }],
  "tree-select": [TreeSelect, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, pick] = useState<string | null>("web");
      return <TreeSelect label={t("Parent department")} value={value} onChange={pick} nodes={[
        { id: "hq", label: t("Head office") }, { id: "engineering", parentId: "hq", label: t("Engineering") },
        { id: "web", parentId: "engineering", label: t("Frontend team") },
        { id: "ops", parentId: "hq", label: t("Operations team"), disabled: true, disabledReason: t("Disabled") },
      ]} />;
    },
  }],
  "multi-tree-select": [MultiTreeSelect, {
    "Default": function Example() {
      const t = useTranslate();
      const [keys, select] = useState(["web", "growth"]);
      const [cascade, toggle] = useState(true);
      return <div className="grid grid-cols-1 gap-3">
        <Checkbox isSelected={cascade} onChange={toggle}>{t("Cascade selection")}</Checkbox>
        <MultiTreeSelect label={t("Partner departments")} value={keys} onChange={select} cascade={cascade}
          defaultExpandedKeys={["hq", "eng"]} nodes={[
            { id: "hq", label: t("Head office") }, { id: "eng", parentId: "hq", label: t("Engineering") },
            { id: "web", parentId: "eng", label: t("Frontend team") },
            { id: "qa", parentId: "eng", label: t("Quality assurance") },
            { id: "product", parentId: "hq", label: t("Product team") },
            { id: "ops", parentId: "hq", label: t("Operations team"), disabled: true },
            { id: "growth", label: t("Growth team") },
          ]} />
      </div>;
    },
  }],
  "icon-picker": [IconPicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [id, pick] = useState<string | null>("legacy");
      return <IconPicker label={t("Menu icon")} value={id} onChange={pick} options={[
        { id: "home", category: t("Workspace"), label: t("Home"), icon: RiHomeLine },
        { id: "calendar", category: t("Workspace"), label: t("Calendar"), icon: RiCalendarLine },
        { id: "team", category: t("Business icons"), label: t("Team"), icon: RiTeamLine },
        { id: "building", category: t("Business icons"), label: t("Company"), icon: RiBuildingLine },
      ]} />;
    },
  }],
  "async-select": [AsyncSelect, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, choose] = useState<AsyncOption | null>({ id: "38", label: t("User") + " 38" });
      const attempts = useRef(0);
      return <div className="grid grid-cols-1 gap-2">
        <AsyncSelect label={t("Department manager")} sourceKey={t("User")} value={value} onChange={choose}
          loadOptions={async ({ query, page }) => {
            await new Promise(resolve => setTimeout(resolve, query === "1" ? 1200 : 150));
            if (query === "error" && attempts.current++ === 0) throw new Error("Demo");
            const rows = Array.from({ length: 40 }, (_, i) => ({ id: String(i + 1), label: t("User") + " " + (i + 1) }))
              .filter(row => query === "error" || row.label.toLowerCase().includes(query.toLowerCase()));
            return { items: rows.slice((page - 1) * 10, page * 10), hasMore: page * 10 < rows.length };
          }} />
        <p className="text-body-2-regular text-text-secondary">{t("Search 1 then 2 to test late results. Search error to retry a failed request.")}</p>
      </div>;
    },
  }],
  "dict-tag": [DictTag, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="flex flex-wrap gap-2">
        {[1, 0, 99, null].map(value => <DictTag key={String(value)} value={value} entries={[
          { value: 1, label: t("Enabled"), color: "lime", icon: RiCheckboxCircleLine },
          { value: 0, label: t("Disabled"), color: "soft", icon: RiForbidLine },
        ]} />)}
      </div>;
    },
  }],
  "editable-table": [EditableTable, {
    "Default": function Example() {
      const t = useTranslate();
      const [query, change] = useState<TableQuery>({ page: 1, pageSize: 5 });
      const [rows, save] = useState([{ id: "A", name: "Engineering" }, { id: "B", name: "Design" }]);
      return <EditableTable label={t("Departments")} query={query} onQueryChange={change}
        data={rows} getRowId={row => row.id}
        columns={[{ id: "name", label: t("Name"), value: row => t(row.name),
          edit: form => <FormField name="name" label={t("Name")} hideLabel required value={t(form.values.name)}
            onChange={name => form.patch({ name })} /> }]}
        onSave={next => {
          if (rows.some(row => row.id !== next.id && t(row.name) === t(next.name))) return { fields: { name: t("Name already exists.") } };
        }} onSaved={next => save(rows.map(row => row.id === next.id ? next : row))} />;
    },
  }],
  "form": [Form, {
    "Default": function Example() {
      const t = useTranslate();
      const [saved, save] = useState("");
      return <Form label={t("Profile")} className="grid gap-4" initialValues={{ name: "" }}
        onSubmit={() => {}} onSaved={row => save(row.name)}>
        {form => <>
          <FormField name="name" label={t("Full name")} required value={form.values.name}
            onChange={name => form.patch({ name })} />
          <output className="text-body-regular text-text-secondary">{form.dirty ? t("Unsaved changes") : saved}</output>
          <FormActions />
        </>}
      </Form>;
    },
  }],
  "form-field": [FormField, {
    "Default": function Example() {
      const t = useTranslate();
      return <><Toaster /><ProForm label={t("Profile")} initialValues={{ email: "" }}
        onSubmit={() => { toast.success(t("Changes saved")); }}>
        {form => <FormField name="email" label={t("Email")} hint={t("Use your work email.")} type="email" required
          validate={text => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? undefined : t("Enter a valid email address.")}
          value={form.values.email} onChange={email => form.patch({ email })} />}
      </ProForm></>;
    },
  }],
  "form-grid": [FormGrid, {
    "Default": function Example() {
      const t = useTranslate();
      return <><Toaster /><ProForm label={t("Company")} initialValues={{ name: "", city: "", address: "" }}
        onSubmit={() => { toast.success(t("Changes saved")); }}>
        {form => <FormGrid>
          <FormField name="name" label={t("Name")} value={form.values.name} onChange={name => form.patch({ name })} />
          <FormField name="city" label={t("City")} value={form.values.city} onChange={city => form.patch({ city })} />
          <FormField name="address" label={t("Address")} className="col-span-full" value={form.values.address}
            onChange={address => form.patch({ address })} />
        </FormGrid>}
      </ProForm></>;
    },
  }],
  "form-section": [FormSection, {
    "Default": function Example() {
      const t = useTranslate();
      return <><Toaster /><ProForm label={t("Profile")} initialValues={{ phone: "" }}
        onSubmit={() => { toast.success(t("Changes saved")); }}>
        {form => <FormSection title={t("Contact details")} collapsible defaultCollapsed
          description={t("Save to locate a missing required field.")}>
          <FormField name="phone" label={t("Phone")} type="tel" required value={form.values.phone}
            onChange={phone => form.patch({ phone })} />
        </FormSection>}
      </ProForm></>;
    },
  }],
  "pro-form": [ProForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [attempts, count] = useState(0);
      const [saved, save] = useState("");
      return <ProForm label={t("Access settings")} initialValues={{ name: "", role: "Member", note: "" }}
        load={async () => ({ name: t("Robin Jones"), role: "Member", note: "" })}
        validate={async row => {
          if (row.name.toLowerCase() === "admin") return { fields: { name: t("Name already exists.") } };
        }}
        onSubmit={async () => {
          count(n => n + 1);
          await new Promise(resolve => setTimeout(resolve, 600));
          if (!attempts) return { message: t("Simulated failure. Save again to retry.") };
        }} onSaved={row => save(row.name)}>
        {form => <>
          <FormSection title={t("Access settings")} description={t("The first save simulates a failure. Choose Viewer to add a note.")}>
            <FormGrid>
              <FormField name="name" label={t("Full name")} required value={form.values.name} onChange={name => form.patch({ name })} />
              <CheckCard label={t("Role")} value={form.values.role} options={["Member", "Viewer"].map(id => ({ id, label: t(id) }))}
                onChange={role => form.patch({ role, note: "" })} />
              {form.values.role === "Viewer" && <FormField name="note" label={t("Notes")} required value={form.values.note}
                onChange={note => form.patch({ note })} />}
            </FormGrid>
          </FormSection>
          <output className="text-body-2-regular text-text-secondary">{t("Save attempts")} · {attempts} {saved && t("Saved") + " · " + saved}</output>
        </>}
      </ProForm>;
    },
    "Save draft": function Example() {
      const t = useTranslate();
      const id = useId();
      const [record, switchTo] = useState<"A" | "B">("A");
      const [saved, save] = useState({ A: { name: "" }, B: { name: "" } });
      const [drafts, edit] = useState(saved);
      return <div className="grid gap-4">
        <ProForm id={id} recordKey={record} label={t("Draft") + " · " + record}
          initialValues={saved[record]} values={drafts[record]}
          onValuesChange={next => edit(all => ({ ...all, [record]: next }))}
          onSubmit={next => save(all => ({ ...all, [record]: next }))}>
          {form => <FormField name="name" label={t("Name") + " · " + record} required
            value={form.values.name} onChange={name => form.patch({ name })} />}
        </ProForm>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => switchTo(record === "A" ? "B" : "A")}>{t("Switch record")}</Button>
          <Button type="submit" form={id}>{t("Save draft")}</Button>
        </div>
        <output>{t("Saved")} · {saved[record].name || "—"}</output>
      </div>;
    },
    "Loading details": function Example() {
      const t = useTranslate();
      const [record, switchTo] = useState("A");
      const [names, save] = useState<Record<string, string>>({});
      const guard = useRef<FormGuard>(null);
      return <div className="grid gap-4">
        <Button variant="secondary" onClick={() => guard.current?.requestLeave(() => switchTo(record === "A" ? "B" : "A"))}>
          {t("Switch record")} · {record}
        </Button>
        <Toaster />
        <ProForm label={t("User details")} guardRef={guard} recordKey={record} initialValues={{ name: "" }}
          load={async () => {
            await new Promise(resolve => setTimeout(resolve, record === "A" ? 1500 : 100));
            return { name: names[record] ?? (record === "A" ? t("Robin Jones") : t("Alex Chen")) };
          }} onSubmit={({ name }) => {
            save(previous => ({ ...previous, [record]: name }));
            toast.success(t("Changes saved"));
          }}>
          {form => <FormField name="name" label={t("Name")} value={form.values.name} onChange={name => form.patch({ name })} />}
        </ProForm>
      </div>;
    },
  }],
  "modal-form": [ModalForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, toggle] = useState(false);
      const [person, save] = useState({ name: "", birth: "" });
      const title = t(person.name ? "Edit user" : "Add user");
      return <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => toggle(true)}>{title}</Button>
        <output>{person.name} {person.birth}</output>
        <ModalForm title={title} mode={person.name ? "edit" : "create"} isOpen={open}
          onOpenChange={toggle} initialValues={person} onSubmit={() => {}} onSaved={save}>
          {form => <FormGrid>
            <FormField name="name" label={t("Full name")} required value={form.values.name}
              onChange={name => form.patch({ name })} />
            <DatePicker fullWidth label={t("Date of birth")} value={form.values.birth ? parseDate(form.values.birth) : null}
              onChange={date => form.patch({ birth: date?.toString() ?? "" })} />
          </FormGrid>}
        </ModalForm>
      </div>;
    },
  }],
  "drawer-form": [DrawerForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, toggle] = useState(false);
      const [names, save] = useState(Array.from({ length: 12 }, (_, index) => t("Team") + " " + (index + 1)));
      return <>
        <Button onClick={() => toggle(true)}>{t("Edit")} · {names[0]}</Button>
        <DrawerForm title={t("Departments")} isOpen={open} onOpenChange={toggle}
          initialValues={{ names }} onSubmit={() => {}} onSaved={row => save(row.names)}>
          {form => form.values.names.map((name, i) => <FormField key={i} name={"names." + i}
            label={t("Department") + " " + (i + 1)} required value={name}
            onChange={next => form.patch({ names: form.values.names.map((text, j) => i === j ? next : text) }, ["names." + i])} />)}
        </DrawerForm>
      </>;
    },
  }],
  "form-list": [FormList, {
    "Default": function Example() {
      const t = useTranslate();
      return <><Toaster /><ProForm label={t("Departments")} initialValues={{ rows: [{ id: "a", name: "" }, { id: "b", name: "" }] }}
        onSubmit={() => { toast.success(t("Changes saved")); }}>
        {form => <FormList label={t("Departments")} value={form.values.rows} getKey={row => row.id}
          create={() => ({ id: crypto.randomUUID(), name: "" })}
          onChange={(rows, key) => form.patch({ rows }, ["rows." + key])}>
          {(row, update) => <FormField name={"rows." + row.id} required label={t("Department")} value={row.name}
            onChange={name => update({ ...row, name })} />}
        </FormList>}
      </ProForm></>;
    },
  }],
  "tag-input": [TagInput, {
    "Default": function Example() {
      const t = useTranslate();
      const [tags, change] = useState(["React", "TypeScript"]);
      return <TagInput label={t("Tags")} max={6} value={tags} onChange={change} />;
    },
  }],
  "check-card": [CheckCard, {
    "Default": function Example() {
      const t = useTranslate();
      const [storage, choose] = useState("cloud");
      const [covers, select] = useState(["sunrise", "floral"]);
      const providers = [
        { id: "local", label: t("Local disk"), icon: RiHardDrive2Line, description: t("Keep files on this device.") },
        { id: "cloud", label: t("Cloud storage"), icon: RiCloudLine, description: t("Sync files across devices.") },
        { id: "server", label: t("Private server"), icon: RiServerLine, description: t("Connect to your own server.") },
      ];
      return <div className="grid min-w-0 grid-cols-1 gap-6">
        <CheckCard.Group label={t("File storage")} value={storage} onChange={choose}>
          {providers.map(({ id, label, icon: Icon, description }) =>
            <CheckCard key={id} value={id} title={label} description={description}
              avatar={<span className="grid size-full place-items-center bg-accent-500/10 text-(--fanoquench-ui-emphasis)"><Icon aria-hidden className="size-5" /></span>}
              subTitle={id === "cloud" && <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-(--fanoquench-ui-emphasis)">{t("Recommended")}</span>} />)}
        </CheckCard.Group>
        <CheckCard.Group multiple gridClassName="grid-cols-3 gap-2 sm:gap-3" label={t("Album covers") + " · " + covers.length + " / 3"} value={covers} onChange={select}>
          {["sunrise", "floral", "space-squid"].map((id, index) =>
            <CheckCard key={id} value={id} title={[t("Sunrise"), t("Flowers"), t("Outer space")][index]}
              cover={<img className="aspect-square sm:aspect-[2/1]" alt="" src={"/carousel/" + id + ".webp"} />} />)}
        </CheckCard.Group>
      </div>;
    },
    "Action bar": function Example() {
      const t = useTranslate();
      const [section, show] = useState("");
      return <div className="mx-auto grid w-full max-w-md gap-3">
        <CheckCard title={t("Page template")} avatar={<RiHomeLine aria-hidden />}
          description={t("Select this template or use the menu to preview a section.")}
          extra={<ActionMenu actions={["Menu", "List", "Form"].map(id => ({
            id, label: t(id), run: () => show(id),
          }))} />} />
        <output className="text-body-2-regular text-text-secondary">
          {section ? t("Current section") + " · " + t(section) : t("Using the menu keeps the card selection unchanged.")}
        </output>
      </div>;
    },
    "Standalone card": function Example() {
      const t = useTranslate();
      const [enabled, set] = useState(true);
      return <CheckCard className="mx-auto w-full max-w-sm" checked={enabled} onChange={set}
        avatar={<RiMailLine className="size-6" aria-hidden />} title={t("Weekly summary")}
        description={t("Email me a report every Monday.")} />;
    },
    "Team selection": function Example() {
      const t = useTranslate();
      return <CheckCard.Group label={t("Reviewers")} multiple defaultValue={["ann", "john"]} options={[
        { value: "ann", avatar: "/avatars/ann-press.webp", title: "Ann Press", description: t("Design") },
        { value: "john", avatar: "/avatars/john-clarkson.webp", title: "John Clarkson", description: t("Engineering") },
        { value: "maria", avatar: "/avatars/maria-lubin.webp", title: "Maria Lubin", description: t("Support team") },
      ]} />;
    },
    "Footer actions": function Example() {
      const t = useTranslate();
      const [details, show] = useState("");
      return <div className="grid gap-4">
        <CheckCard.Group label={t("Sign-in method")} defaultValue="password">
          <CheckCard value="password" title={t("Password")} avatar={<RiLockPasswordLine aria-hidden />}
            description={t("Sign in with your account password.")}
            actions={<Button size="small" variant="ghost" onClick={() => show(t("Use at least 12 characters."))}>{t("Details")}</Button>} />
          <CheckCard value="email" title={t("Email code")} avatar={<RiMailLine aria-hidden />}
            description={t("Receive a one-time code by email.")}
            actions={<Button size="small" variant="ghost" onClick={() => show(t("The code expires in 5 minutes."))}>{t("Details")}</Button>} />
        </CheckCard.Group>
        <output className="text-body-2-regular text-text-secondary">{details || t("View details without changing your selection.")}</output>
      </div>;
    },
    "Sizes and borders": function Example() {
      const t = useTranslate();
      return <div className="grid gap-5">
        {(["small", "default", "large"] as const).map((size, index) =>
          <CheckCard.Group key={size} label={[t("Small"), t("Default"), t("Large")][index]} size={size}
            options={[t("Bordered"), t("Borderless"), t("Transparent")].map((title, i) => ({
              value: String(i), title, bordered: i !== 1, ghost: i === 2,
            }))} defaultValue="0" className="rounded-2xl bg-background-secondary-default p-3" />)}
      </div>;
    },
    "Disabled and loading": function Example() {
      const t = useTranslate();
      const [loading, set] = useState(true);
      return <div className="grid justify-items-start gap-4">
        <CheckCard.Group className="w-full" label={t("Role")} multiple defaultValue={["member"]}>
          <CheckCard value="member" title={t("Member")} disabled />
          <CheckCard value="admin" title={t("Admin")} disabled />
          <CheckCard value="viewer" title={t("Viewer")} loading={loading} />
        </CheckCard.Group>
        <Button size="small" variant="secondary" onClick={() => set(!loading)}>{t("Toggle loading")}</Button>
      </div>;
    },
    "Form submission": function Example() {
      const t = useTranslate();
      const [result, set] = useState("");
      return <form className="grid min-w-0 grid-cols-1 gap-5" onReset={() => set("")} onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        set([data.get("role"), ...data.getAll("teams")].map(id => t(String(id))).join(" · "));
      }}>
        <CheckCard name="role" label={t("Role")} defaultValue="Member"
          options={["Admin", "Member", "Viewer"].map(id => ({ id, label: t(id) }))} />
        <CheckCard name="teams" label={t("Departments")} multiple defaultValue={["Design"]}
          options={["Design", "Engineering", "Support team"].map(id => ({ id, label: t(id) }))} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="small">{t("Submit")}</Button>
          <Button type="reset" size="small" variant="secondary">{t("Reset")}</Button>
          <output className="text-body-2-regular text-text-secondary">{result}</output>
        </div>
      </form>;
    },
  }, { "Team selection": CheckCardGroup, "Sizes and borders": CheckCardGroup, "Form submission": CheckCardGroup }],
  "date-time-picker": [DateTimePicker, {
    "Default": function Example() {
      const t = useTranslate();
      const [zone, select] = useState("Asia/Shanghai");
      const [value, change] = useState<string | null>("2027-01-18T02:30:00.000Z");
      return <div className="grid gap-4">
        <CheckCard label={t("Time zone")} value={zone} onChange={select}
          options={["Asia/Shanghai", "UTC", "America/New_York"].map(id => ({ id, label: id }))} />
        <DateTimePicker label={t("Access expires")} value={value} onChange={change} timeZone={zone} />
        <output dir="ltr" className="text-body-2-regular text-text-secondary">{value ?? "—"}</output>
      </div>;
    },
  }],
  "form-actions": [FormActions, {
    "Default": function Example() {
      const t = useTranslate();
      return <Form label={t("Profile")} initialValues={{ name: "Robin" }} className="grid gap-4"
        onSubmit={async () => { await new Promise(resolve => setTimeout(resolve, 800)); }}
        onSaved={() => toast.success(t("Changes saved"))}>
        {form => <>
          <Toaster />
          <FormField name="name" label={t("Full name")} required value={form.values.name}
            onChange={name => form.patch({ name })} />
          <FormActions />
        </>}
      </Form>;
    },
  }],
  "page-container": [PageContainer, {
    "Default": function Example() {
      const t = useTranslate();
      const [expanded, show] = useState(true);
      return <PageContainer title={t("User management")} className="h-72 bg-background-full p-3"
        toolbar={<Button size="small" variant="secondary" onClick={() => show(!expanded)}>{t(expanded ? "Collapse" : "Expand")}</Button>}>
        <div className="grid gap-2">
          {Array.from({ length: expanded ? 12 : 1 }, (_, i) => <div key={i}
            className="rounded-xl border border-border-button-default bg-background-primary-default p-4 text-body-medium text-text-primary">
            {t("Department")} {i + 1}
          </div>)}
        </div>
      </PageContainer>;
    },
  }],
  "master-detail-layout": [MasterDetailLayout, {
    "Default": function Example() {
      const t = useTranslate();
      const [selected, select] = useState("Engineering");
      const items = ["Engineering", "Design", "Product team"].map(id => ({ id, label: t(id) }));
      return <MasterDetailLayout className="h-80" detailTitle={t(selected)} selectedKey={selected} onSelectionChange={select}
        master={open => <NavListPanel title={t("Departments")} items={items} selectedKey={selected} onSelectionChange={open} />}>
        <div className="p-4"><Descriptions items={[
          { label: t("Department"), value: t(selected) },
          { label: t("Members"), value: selected === "Engineering" ? 12 : selected === "Design" ? 4 : 8 },
        ]} /></div>
      </MasterDetailLayout>;
    },
  }],
  "split-pane": [SplitPane, {
    "Default": function Example() {
      const t = useTranslate();
      const [width, setWidth] = useState(240);
      return <div className="grid gap-3">
        <SplitPane className="h-44" width={width} defaultWidth={240} onWidthChange={setWidth} minWidth={96} secondaryMinWidth={96}
          primary={<div className="h-full rounded-xl bg-background-secondary-default p-3 text-body-medium">{t("Departments")}</div>}
          secondary={<div className="h-full rounded-xl border border-border-button-default p-3 text-body-medium">{t("User list")}</div>} />
        <p className="text-body-2-regular text-text-secondary">{t("Drag or use the arrow keys. Double-click to reset.")}</p>
      </div>;
    },
    "RTL": function Example() {
      const t = useTranslate();
      return <DirectionProvider locale="ar">
        <SplitPane className="h-44" minWidth={96} secondaryMinWidth={96}
          primary={<div className="h-full rounded-xl bg-background-secondary-default p-3">{t("Departments")}</div>}
          secondary={<div className="h-full rounded-xl border border-border-button-default p-3">{t("User list")}</div>} />
      </DirectionProvider>;
    },
  }],
  "nav-list-panel": [NavListPanel, {
    "Default": function Example() {
      const t = useTranslate();
      const [selected, select] = useState("order_status");
      const [favorites, update] = useState<string[]>([]);
      const items = [["order_status", "Order status"], ["ticket_priority", "Ticket priority"],
        ["task_status", "Task status"], ["device_type", "Device type"]].map(([id, name]) => {
        const saved = favorites.includes(id);
        return { id, label: t(name), description: id, trailing: saved && <StatusTag>{t("Saved")}</StatusTag>,
          actions: [{ id: "save", label: t(saved ? "Remove from favorites" : "Add to favorites"),
            run: () => update(saved ? favorites.filter(key => key !== id) : [...favorites, id]) }] };
      });
      return <div className="mx-auto h-80 max-w-sm"><NavListPanel title={t("Dictionaries")} items={items}
        selectedKey={selected} pageSize={3} onSelectionChange={select} /></div>;
    },
  }],
  "section-navigation": [SectionNavigation, {
    "Default": function Example() {
      const t = useTranslate();
      const sections = [
        { id: "profile", label: t("Profile"), content: <Descriptions items={[
          { label: t("Department"), value: t("Design") },
          { label: t("Job title"), value: t("Product designer") },
        ]} /> },
        { id: "contact", label: t("Contact details"), content: <Descriptions items={[
          { label: t("Email"), value: <bdi dir="ltr">lin@example.com</bdi> },
          { label: t("Phone"), value: null },
        ]} /> },
        { id: "permissions", label: t("Permissions"), content: <Descriptions items={[
          { label: t("Account role"), value: t("Member") },
          { label: t("Two-factor authentication"), value: <StatusTag color="lime">{t("Enabled")}</StatusTag> },
        ]} /> },
      ];
      return <div className="h-80"><SectionNavigation sections={sections} /></div>;
    },
  }],
  "pro-table": [ProTable, {
    "Batch selection": function Example() {
      const t = useTranslate();
      const [keys, select] = useState<string[]>([]);
      const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 5 });
      const [done, setDone] = useState<string[]>([]);
      const [term, search] = useState("");
      const rows = Array.from({ length: 32 }, (_, i) => ({
        id: "REQ-" + (1020 + i), quantity: i % 7 + 1, minutes: i * 3, locked: i % 4 === 0,
      })).filter(row => row.id.toLowerCase().includes(term.trim().toLowerCase()));
      const reset = (value: string) => { search(value); setQuery({ ...query, page: 1 }); };
      return <ProTable responsive label={t("Requests")} data={rows} query={query} onQueryChange={setQuery}
        search={<KeywordInput label={t("Request ID")} value={term} onChange={reset} />}
        filtered={!!term} onReset={() => reset("")}
        toolbar={<OverflowList label={t("More actions")} className="w-40 max-w-full" actions={[
          { id: "clear", label: t("Clear filters"), run: () => reset("") },
          { id: "reset", label: t("Reset"), run: () => { reset(""); select([]); setDone([]); } },
        ]} />}
        pageSizes={[5, 10, 20]} getRowId={row => row.id} preferenceKey="examples:requests"
        columns={[
          { id: "id", label: t("Request ID"), value: row => row.id, sortable: true, pinned: true },
          { id: "quantity", label: t("Quantity"), value: row => row.quantity, sortable: true, summary: "sum" },
          { id: "minutes", label: t("Duration (min)"), hideBelow: 850, value: row => row.minutes, summary: "average" },
          { id: "status", label: t("Status"), render: row => t(row.locked ? "Read only" : done.includes(row.id) ? "Completed" : "Pending") },
          { id: "actions", label: t("Actions"), pinEnd: true, required: true, render: row => <TableActions label={row.id} actions={[
            { id: "mark", label: t("Mark complete"), disabledReason: row.locked ? t("Read only") : undefined,
              run: () => setDone([...done, row.id]) },
          ]} /> },
        ]}
        selection={{ scope: "across", keys, onChange: select, label: row => row.id, disabled: row => row.locked,
          actions: selected => <Button size="xs" onClick={() => { setDone([...done, ...selected]); select([]); }}>{t("Mark complete")}</Button> }} />;
    },
    "Current page": function Example() {
      const t = useTranslate();
      const [keys, select] = useState<string[]>([]);
      const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 5 });
      const rows = Array.from({ length: 12 }, (_, i) => ({ id: "INV-" + i, quantity: i + 1 }));
      return <ProTable label={t("Invoices")} data={rows} query={query} onQueryChange={setQuery}
        getRowId={row => row.id} summaryScope="all" selection={{ scope: "page", keys, onChange: select, label: row => row.id }}
        columns={[
          { id: "id", label: t("Invoice"), value: row => row.id, summary: data => data.length },
          { id: "quantity", label: t("Quantity"), value: row => row.quantity, sortable: true, summary: "sum" },
        ]} />;
    },
  }],
  "virtual-table": [VirtualTable, {
    "Large dataset": function Example() {
      const t = useTranslate();
      const [rows] = useState(() => Array.from({ length: 10000 }, (_, i) => ({
        id: "REQ-" + (10001 + i), quantity: i % 20, minutes: i % 90,
      })));
      return <VirtualTable aria-label={t("Requests")} data={rows} height={320} getRowId={r => r.id} columns={[
        { key: "id", header: t("Request ID") },
        { key: "quantity", header: t("Quantity"), type: "number", summary: "sum", filterable: true },
        { key: "minutes", header: t("Duration (min)"), type: "number", filterable: true },
      ]} />;
    },
  }],
  "query-filter": [QueryFilter, {
    "Instant search": function Example() {
      const t = useTranslate();
      const empty = { keyword: "", devices: [] as string[] };
      const [value, change] = useState(empty);
      return <div className="grid gap-4">
        <QueryFilter instant value={value} empty={empty} onChange={change}>
          {({ draft, update }) => <>
            <KeywordInput label={t("Search")} value={draft.keyword} onChange={keyword => update({ keyword })} />
            <div className="min-w-0 flex-1 basis-48">
              <FilterSelect label={t("Device")} multiple value={draft.devices} onChange={devices => update({ devices })}
                options={["Mobile", "Desktop", "Tablet"].map(id => ({ id, label: t(id) }))} />
            </div>
          </>}
        </QueryFilter>
        <output className="text-body-regular wrap-anywhere text-text-secondary">
          {t("Applied filters")} · {[value.keyword, ...value.devices.map(t)].filter(Boolean).join(" / ") || t("All")}
        </output>
      </div>;
    },
    "Manual search": function Example() {
      const t = useTranslate();
      const [value, change] = useState({ keyword: "" });
      return <QueryFilter value={value} empty={{ keyword: "" }} onChange={change}
        describe={v => v.keyword ? [{ id: "q", label: v.keyword, clear: { keyword: "" } }] : []}>
        {({ draft, update, submit }) => <KeywordInput label={t("Search")} value={draft.keyword}
          onChange={keyword => update({ keyword })} onSubmit={submit} />}
      </QueryFilter>;
    },
  }],
  "action-menu": [ActionMenu, {
    "Default": function Example() {
      const t = useTranslate();
      const [archived, archive] = useState(false);
      return <div className="flex items-center gap-2">
        <StatusTag>{t(archived ? "Archived" : "Active")}</StatusTag>
        <ActionMenu actions={[
          { id: "archive", label: t(archived ? "Restore" : "Archive"), run: () => archive(!archived) },
          { id: "delete", label: t("Delete"), disabledReason: t("Read only"), run: () => {} },
        ]} />
      </div>;
    },
  }],
  "confirm-dialog": [AlertDialog, {
    "Retry": function Example() {
      const t = useTranslate();
      const [open, toggle] = useState(false);
      const [failed, fail] = useState(false);
      return <>
        <Button onClick={() => { fail(false); toggle(true); }}>{t("Try saving")}</Button>
        <AlertDialog isOpen={open} onOpenChange={toggle} title={t("Save changes")} variant="default"
          confirmLabel={t(failed ? "Retry" : "Save")} cancelLabel={t("Cancel")} pendingLabel={t("Saving")}
          onConfirm={async () => {
            await new Promise(resolve => setTimeout(resolve, 500));
            if (!failed) throw Error("Demo");
          }} onConfirmError={() => fail(true)}>
          {failed && <Banner tone="error">{t("Save failed. Try again.")}</Banner>}
        </AlertDialog>
      </>;
    },
  }],
  "banner": [Banner, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid gap-2">
        <Banner>{t("Read only")}</Banner>
        <Banner tone="warning">{t("Unsaved changes")}</Banner>
        <Banner tone="error">{t("Could not load data")}</Banner>
        <Banner tone="success">{t("Saved")}</Banner>
      </div>;
    },
  }],
  "result": [Result, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid gap-2 sm:grid-cols-2">
        <Result status={403} /><Result status={404} /><Result status="success" description={t("Saved")} /><Result status="error" />
      </div>;
    },
    "Empty": function Example() { return <Empty />; },
    "Loading": function Example() { return <LoadingState />; },
    "Retry": function Example() {
      const t = useTranslate();
      const [ok, retry] = useState(false);
      return ok ? <Result status="success" /> : <ErrorState message={t("Try again")} onRetry={() => retry(true)} />;
    },
  }, { "Empty": Empty, "Loading": LoadingState, "Retry": ErrorState }],
  "copy-button": [CopyButton, {
    "Default": function Example() { return <CopyButton value="hello@example.com" />; },
  }],
  "ellipsis-text": [EllipsisText, {
    "Default": function Example() {
      const t = useTranslate();
      const text = t("Sample devices only. Signing out here does not affect real accounts.");
      return <div className="grid w-36 gap-4"><EllipsisText>{text}</EllipsisText><EllipsisText lines={2}>{text}</EllipsisText></div>;
    },
  }],
  "status-tag": [StatusTag, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="flex gap-2"><StatusTag color="lime">{t("Active")}</StatusTag><StatusTag>{t("Idle")}</StatusTag></div>;
    },
    "Overflow": function Example() {
      const t = useTranslate();
      return <div className="w-36"><OverflowTagList tags={["Mobile", "Desktop", "Tablet", "Unknown"].map(t)} /></div>;
    },
  }, { "Overflow": OverflowTagList }],
  "descriptions": [Descriptions, {
    "Default": function Example() {
      const t = useTranslate();
      return <Descriptions items={[
        { label: t("Session ID"), value: "S-174" }, { label: t("Location"), value: null },
        { label: t("Signed in"), full: true, value: <DateTimeText timeZone="UTC" value="2026-01-01T18:05:00Z" /> },
      ]} />;
    },
    "Relative time": function Example() { return <DateTimeText value={0} relativeTo={7200000} />; },
  }, { "Relative time": DateTimeText }],
} as const;
