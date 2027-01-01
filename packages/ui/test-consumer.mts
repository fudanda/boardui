// Resolve only the installed package. No site aliases, ambient CSS shims or skipLibCheck.
import "@fanoquench/ui/styles.css";
import { createElement as h } from "react";
import { FanoQuenchUIProvider, useAdaptiveLayout, defaultAdaptiveSettings } from "@fanoquench/ui/appearance";
import type { AdaptiveLayout, AdaptiveTier } from "@fanoquench/ui";
import { DashboardShell } from "@fanoquench/ui/app-shell";
import { ExtensionLayout, PluginCatalog, ChartPanel } from "@fanoquench/ui/page-layout";
import { FilterBuilder, ProTable, EnterpriseTable } from "@fanoquench/ui/pro-table";
import { DrawerForm, SchemaForm, EntityReference } from "@fanoquench/ui/pro-form";
import { Descriptions } from "@fanoquench/ui/feedback";
import { Button } from "@fanoquench/ui/button";
import { AuthFrame } from "@fanoquench/ui/input";
import { Dropdown } from "@fanoquench/ui/dropdown";
import { Modal } from "@fanoquench/ui/modal";
import { Pagination } from "@fanoquench/ui/pagination";
import { Cascader, Select, CheckCard, type CheckCardGroupProps } from "@fanoquench/ui/select";

export const controls = { DashboardShell, ProTable, EnterpriseTable, ChartPanel, DrawerForm, SchemaForm,
  EntityReference, Descriptions, Button, AuthFrame, Dropdown, Modal, Pagination, Select };

const teams: CheckCardGroupProps = {
  name: "teams", label: "Teams", multiple: true, defaultValue: ["design"],
  options: [{ value: "design", title: "Design" }], onChange: values => values.map(value => value.toUpperCase()),
};
export const cards = [
  h(Cascader, { label: "Path", options: [{ id: "root", label: "Root" }], multiple: true, value: ["root"], onChange: (ids: string[]) => ids.length }),
  h(FilterBuilder, { fields: [{ id: "title", type: "text", label: "Title" }], value: { combinator: "and", rules: [] }, onChange: group => group.rules.length }),
  h(CheckCard.Group, teams),
  h(CheckCard, { title: "Digest", checked: true, onChange: (enabled: boolean) => !enabled }),
  h(CheckCard, { label: "Role", options: [{ id: "admin", label: "Admin" }], onChange: (id: string) => id.toUpperCase() }),
];

function Catalog() {
  const layout: AdaptiveLayout = useAdaptiveLayout();
  const tier: AdaptiveTier = layout.tier;
  return h(ExtensionLayout, { title: tier, standalone: true, onBack() {},
    children: h(PluginCatalog, { label: "Extensions", items: [{ id: "notes", name: "Notes" }] }) });
}

export const page = h(FanoQuenchUIProvider, {
  locale: "zh-CN", adaptive: defaultAdaptiveSettings, children: h(Catalog),
});
