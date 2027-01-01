/** In-memory demonstration state only. No code or packages are fetched. */
export type DemoPlugin = {
  id: string;
  installed: boolean;
  version: string;
  next?: string;
  previous?: string;
  northwind: boolean;
  maple: boolean;
};
export type CatalogAction = "install" | "uninstall" | "upgrade" | "rollback";
export type CatalogScope = "platform" | "northwind" | "maple";

export function changePackage<T extends DemoPlugin>(row: T, action: CatalogAction): T {
  switch (action) {
    case "install": return row.installed ? row : { ...row, installed: true };
    case "uninstall": return { ...row, installed: false, northwind: false, maple: false, previous: undefined };
    case "upgrade": return !row.installed || !row.next ? row : {
      ...row, previous: row.version, version: row.next, next: undefined,
    };
    case "rollback": return !row.installed || !row.previous ? row : {
      ...row, previous: undefined, version: row.previous, next: row.version,
    };
  }
}

export function changeEnterprise<T extends DemoPlugin>(row: T, scope: CatalogScope, enabled: boolean): T {
  return row.installed && scope !== "platform" ? { ...row, [scope]: enabled } : row;
}
