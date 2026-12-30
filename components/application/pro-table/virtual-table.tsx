"use client";

import { DataGrid, type DataGridProps } from "@/components/application/data-grid/data-grid";

/** Fixed-height, read-only view sharing DataGrid's virtual window and keyboard model. */
export function VirtualTable<T extends object>(props: Omit<DataGridProps<T>, "onDataChange">) {
  return <DataGrid {...props} onDataChange={undefined} />;
}
