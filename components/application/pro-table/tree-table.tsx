"use client";

import { useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowRightSLine, RiContractUpDownLine, RiExpandUpDownLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { SearchField } from "@/components/base/search-field/search-field";
import { visibleRows, type TreeNode } from "@/components/base/tree-view/model";
import { useTree, type ExpansionProps } from "@/components/base/tree-view/use-tree";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useDirection } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import { ProTable, type ProColumn, type TablePreference } from "./pro-table";

export interface TreeTableProps<T extends TreeNode> extends ExpansionProps {
  label: string;
  nodes: readonly T[];
  /** Set hideBelow to a pixel width on secondary columns to collapse them in smaller containers. */
  columns: Omit<ProColumn<T>, "sortable">[];
  nameLabel?: string;
  nameWidth?: number;
  renderName?: (node: T) => ReactNode;
  toolbar?: ReactNode;
  /** Reflow rows as a compact list below 640px of usable table width. */
  responsive?: boolean;
  query?: string;
  // Apply only a submitted term. Pass an empty string for server-filtered nodes.
  appliedQuery?: string;
  onQueryChange?: (query: string) => void;
  searchLabel?: string;
  onSearchSubmit?: (query: string) => void;
  filter?: (node: T) => boolean;
  filterKey?: string;
  onReset?: () => void;
  preferenceKey?: string;
  preference?: TablePreference;
  onPreferenceChange?: (next: TablePreference) => void;
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
}

export function TreeTable<T extends TreeNode>({ label, nodes, columns, nameLabel, nameWidth = 300, renderName,
  toolbar, responsive, query, onQueryChange, filter, filterKey, onReset, preferenceKey, loading, error, onRefresh,
  preference, onPreferenceChange, searchLabel, onSearchSubmit, appliedQuery,
  ...expansion }: TreeTableProps<T>) {
  const t = useTranslate();
  const direction = useDirection();
  const [local, search] = useState("");
  const text = query ?? local;
  const term = appliedQuery ?? text;
  const { tree, branches, matches, included, expanded, expand } = useTree(nodes, term, expansion, filter, filterKey);
  const { levels, rows } = visibleRows(tree, included, expanded);
  const parents = new Set(branches);
  function change(value: string) {
    if (query === undefined) search(value);
    onQueryChange?.(value);
  }
  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    expand([...next]);
  }
  const branch: ProColumn<T> = {
    id: "__tree", label: nameLabel ?? t("Name"), width: nameWidth, minWidth: 200, required: true, pinned: true,
    value: item => item.label,
    render: item => {
      const depth = (levels.get(item.id) ?? 1) - 1;
      const open = expanded.has(item.id);
      return <div className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: Math.min(depth * 1.25, 7.5) + "rem" }}>
        {parents.has(item.id) ? <Button size="xs" iconOnly variant="ghost" aria-expanded={open}
          data-expand={item.id} aria-label={t(open ? "Collapse" : "Expand") + " · " + item.label}
          leadingIcon={open ? RiArrowDownSLine : RiArrowRightSLine} onClick={() => toggle(item.id)} /> :
          <span aria-hidden className="size-6 shrink-0" />}
        <div className={cx("flex min-w-0 flex-1 items-center gap-2", !matches.has(item.id) && "text-text-tertiary")}>
          {renderName ? renderName(item) : <bdi>{item.label}</bdi>}
        </div>
      </div>;
    },
  };

  return <div data-slot="tree-table" className="min-w-0" onKeyDownCapture={event => {
    if (!(event.target instanceof HTMLElement) || event.altKey || event.ctrlKey || event.metaKey) return;
    const id = event.target.dataset.expand;
    if (!id || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
    const forward = (event.key === "ArrowRight") === (direction === "ltr");
    if (forward === expanded.has(id)) return;
    event.preventDefault();
    event.stopPropagation();
    toggle(id);
  }}>
    <ProTable responsive={responsive} label={label} title={<>{label}<StatusTag>{matches.size}</StatusTag></>}
      data={rows} getRowId={row => row.id} columns={[branch, ...columns]}
      query={{ page: 1, pageSize: Math.max(1, rows.length) }} onQueryChange={() => {}}
      hierarchy={row => ({ level: levels.get(row.id)!, expanded: parents.has(row.id) ? expanded.has(row.id) : undefined })}
      scrollKey={JSON.stringify([term, filterKey])} loading={loading} error={error} onRefresh={onRefresh}
      filtered={!!term || !!filter} onReset={() => { change(""); onReset?.(); }} preferenceKey={preferenceKey}
      preference={preference} onPreferenceChange={onPreferenceChange}
      search={<SearchField shape="rounded" size="small" className="w-full" value={text} onChange={change}
          placeholder={searchLabel ?? t("Search") + " · " + label} clearLabel={t("Clear search")}
          onSubmit={onSearchSubmit} onClear={() => onSearchSubmit?.("")} />}
      toolbar={<>
        {toolbar}
        <Button variant="secondary" size="small" leadingIcon={RiExpandUpDownLine} iconOnly
          title={t("Expand all")} aria-label={t("Expand all")} disabled={branches.every(id => expanded.has(id))}
          onClick={() => expand(branches)} />
        <Button variant="secondary" size="small" leadingIcon={RiContractUpDownLine} iconOnly
          title={t("Collapse all")} aria-label={t("Collapse all")} disabled={!branches.some(id => expanded.has(id))}
          onClick={() => expand([])} />
      </>} />
  </div>;
}
