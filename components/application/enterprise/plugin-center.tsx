"use client";

import { useState } from "react";
import { RiPuzzleLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { TableActions } from "@/components/application/pro-table/controls";
import { INSTALLED_PLUGINS, PLUGIN_CATALOG } from "@/components/application/settings/settings-plugins-data";
import { Button } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { AlertDialog } from "@/components/base/modal/modal";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { PluginCatalog } from "./plugin-catalog";
import { changeEnterprise, changePackage, type CatalogAction, type CatalogScope } from "./plugin-demo";

const seed = PLUGIN_CATALOG.slice(0, 7).map(plugin => {
  const installed = INSTALLED_PLUGINS.find(row => row.id === plugin.id);
  return { ...plugin, installed: !!installed, northwind: !!installed?.enabled, maple: installed?.id === "screenshot",
    previous: undefined as string | undefined, next: installed?.update?.version };
});

export function PluginCenter() {
  const t = useTranslate();
  const [scope, choose] = useState<CatalogScope>("platform");
  const [rows, update] = useState(seed);
  const [dialog, confirm] = useState<{ row: typeof seed[number]; action: CatalogAction }>();
  const titles = { platform: t("Platform packages"), northwind: "Northwind Studio", maple: "Maple Labs" };
  const title = t("Plugin center");
  const labels = { install: t("Install"), upgrade: t("Upgrade plugin"), rollback: t("Roll back version"), uninstall: t("Uninstall") };
  const platform = scope === "platform";
  const items = rows.filter(row => platform || row.installed).map(row => {
    const enabled = scope !== "platform" ? row[scope] : undefined;
    return { ...row, enabled, identifier: row.id, name: t(row.name), description: t(row.description),
      badge: platform ? (
        <>
          <StatusTag color={row.installed ? "lime" : "soft"}>{t(row.installed ? "Installed" : "Not installed")}</StatusTag>
          {row.installed && row.next && <StatusTag color="blue">{t("New version")} · {row.next}</StatusTag>}
        </>
      ) : undefined,
    };
  });
  return <StarterFrame title={title} icon={RiPuzzleLine}>
    <main className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button variant="secondary" size="small" onClick={() => { choose("platform"); update(seed); }}>{t("Reset")}</Button>
      </>}>
        <div className="@container flex min-w-0 flex-col gap-4">
          <SegmentedControl aria-label={t("Plugin scope")} className="grid w-full grid-cols-3 overflow-clip @lg:w-fit"
            selectedKeys={[scope]} onSelectionChange={keys => choose(keys.has("northwind") ? "northwind" : keys.has("maple") ? "maple" : "platform")}>
            <SegmentedControlItem id="platform">{t("Platform packages")}</SegmentedControlItem>
            <SegmentedControlItem id="northwind">Northwind</SegmentedControlItem>
            <SegmentedControlItem id="maple">Maple</SegmentedControlItem>
          </SegmentedControl>
          <PluginCatalog key={scope} label={titles[scope]} items={items}
            onToggle={platform ? undefined : (item, value) =>
              update(list => list.map(row => row.id === item.id ? changeEnterprise(row, scope, value) : row))}
            actions={platform ? row => {
              const commands: CatalogAction[] = !row.installed ? ["install"] : row.next ? ["upgrade", "uninstall"]
                : row.previous ? ["rollback", "uninstall"] : ["uninstall"];
              return <TableActions label={t("More actions") + " · " + row.name}
                actions={commands.map(action => ({ id: action, label: labels[action], danger: action === "uninstall",
                  run: () => confirm({ row, action }) }))} />;
            } : undefined} />
        </div>
      </PageContainer>
      {dialog && <AlertDialog isOpen onOpenChange={open => { if (!open) confirm(undefined); }}
        title={labels[dialog.action] + " · " + dialog.row.name}
        description={dialog.action === "uninstall" ? t("Uninstalling disables the plugin for both demo enterprises.")
          : <bdi>{t("Version")} {dialog.action === "upgrade" ? dialog.row.next
            : dialog.action === "rollback" ? dialog.row.previous : dialog.row.version}</bdi>}
        variant={dialog.action === "uninstall" ? "danger" : "default"}
        cancelLabel={t("Cancel")} confirmLabel={labels[dialog.action]}
        onConfirm={() => update(list => list.map(row => row.id === dialog.row.id ? changePackage(row, dialog.action) : row))} />}
    </main>
  </StarterFrame>;
}
