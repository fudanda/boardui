import type { TablePreference, TableQuery } from "@/components/application/pro-table/model";

export type TableView<T> = {
  filters: T;
  sort?: TableQuery["sort"];
  columns: TablePreference;
  pageSize: number;
};

export type SavedView<T> = {
  id: string;
  name: string;
  value: TableView<T>;
  locked?: boolean;
};

export function snapshotView<T>(value: TableView<T>): TableView<T> {
  // Table preferences contain mutable arrays and width maps. Never alias the editing draft.
  return structuredClone(value);
}

export function viewNameError(views: readonly { id: string; name: string }[], name: string, except?: string) {
  const normalize = (text: string) => text.trim().normalize("NFKC").toLowerCase();
  if (!normalize(name)) return "Enter a view name";
  if (views.some(view => view.id !== except && normalize(view.name) === normalize(name))) return "View name already exists";
}
