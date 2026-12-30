"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";

/** Shared by the documentation and free component gallery. */
export function TreeViewPreview({ compact = false }: { compact?: boolean }) {
  const t = useTranslate();
  return (
    <TreeView
      aria-label={t("Project files")}
      defaultExpandedKeys={["src", "components"]}
      defaultSelectedKeys={["components"]}
      className="max-w-sm"
    >
      <TreeViewItem id="src" label={t("src")}>
        <TreeViewItem id="components" label={t("components")}>
          <TreeViewItem id="button" label={t("button.tsx")} iconClassName="text-accent-700" />
          <TreeViewItem id="button-styles" label={t("button.module.css")} iconClassName="text-chart-5-active" />
          {!compact && <TreeViewItem id="input" label={t("input.tsx")} iconClassName="text-accent-700" />}
        </TreeViewItem>
        {!compact && (
          <TreeViewItem id="hooks" label={t("hooks")}>
            <TreeViewItem id="use-theme" label={t("use-theme.ts")} iconClassName="text-accent-700" />
            <TreeViewItem id="use-media-query" label={t("use-media-query.ts")} iconClassName="text-accent-700" />
          </TreeViewItem>
        )}
        <TreeViewItem id="page" label={t("page.tsx")} iconClassName="text-accent-700" />
      </TreeViewItem>
      {!compact && (
        <TreeViewItem id="public" label={t("public")}>
          <TreeViewItem id="logo" label={t("logo.svg")} iconClassName="text-chart-5-active" />
          <TreeViewItem id="favicon" label={t("favicon.ico")} />
        </TreeViewItem>
      )}
      <TreeViewItem id="readme" label={t("README.md")} iconClassName="text-chart-1-active" />
      {!compact && <TreeViewItem id="package" label={t("package.json")} />}
      {!compact && <TreeViewItem id="tsconfig" label={t("tsconfig.json")} />}
    </TreeView>
  );
}
