"use client";

import type { ReactNode } from "react";
import { RiAddLine } from "@remixicon/react";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { TreeTable, type TreeTableProps } from "@/components/application/pro-table/tree-table";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import type { TreeNode } from "@/components/base/tree-view/model";

export interface HierarchyTableProps<T extends TreeNode> extends TreeTableProps<T> {
  title: string;
  className?: string;
  pageActions?: ReactNode;
  create?: { label: string; onClick: () => void; disabled?: boolean };
  status?: {
    label: string;
    value: string;
    options: readonly { id: string; label: string }[];
    onChange: (id: string) => void;
  };
  icon?: (row: T) => typeof RiAddLine | undefined | null;
  children?: ReactNode;
}

/** The enterprise hierarchy screen leaves filtering, actions and editor state with its host. */
export function HierarchyTable<T extends TreeNode>({
  title, className, pageActions, create, status, icon, toolbar, children, renderName, ...table
}: HierarchyTableProps<T>) {
  return <PageContainer title={title} className={className} toolbar={<>
    {pageActions}
    {create && <Button size="small" leadingIcon={RiAddLine} disabled={create.disabled} onClick={create.onClick}>
      {create.label}
    </Button>}
  </>}>
    {children}
    <TreeTable {...table} toolbar={<>
      {status && <Select size="sm" aria-label={status.label} selectedKey={status.value}
        onSelectionChange={key => status.onChange(String(key))}>
        {status.options.map(item => <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>)}
      </Select>}
      {toolbar}
    </>} renderName={row => {
      const Icon = icon?.(row);
      return <>{Icon && <Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />}
        {renderName ? renderName(row) : <bdi data-hierarchy-id={row.id} tabIndex={-1}
          className="wrap-anywhere text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          {row.label}
        </bdi>}</>;
    }} />
  </PageContainer>;
}
