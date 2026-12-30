export type ItemKind = "Department" | "Directory" | "Menu page" | "Action";
export type HierarchyItem = {
  id: string; parentId: string | null; label: string; kind: ItemKind;
  enabled: boolean; code: string; icon: string | null; path: string;
  manager: string | null; partners: string[];
};

export function newItem(kind: ItemKind, parentId: string | null): HierarchyItem {
  return { id: "", parentId, kind, label: "", code: "", enabled: true, icon: null, path: "", manager: null, partners: [] };
}

export function parentIssue(parent: HierarchyItem, item: HierarchyItem, descendants: ReadonlySet<string>) {
  if (item.id === parent.id) return "Current item";
  if (descendants.has(parent.id)) return "Descendant";
  if (!parent.enabled && item.parentId !== parent.id) return "Disabled";
  if (item.kind === "Department") return parent.kind === "Department" ? undefined : "Choose a department";
  if (item.kind === "Action") return parent.kind === "Menu page" ? undefined : "Choose a page";
  return parent.kind === "Directory" ? undefined : "Choose a directory";
}

export function childKind(parent: HierarchyItem): ItemKind | null {
  if (!parent.enabled || parent.kind === "Action") return null;
  return parent.kind === "Department" ? "Department" : parent.kind === "Menu page" ? "Action" : "Menu page";
}

export function changeKind(item: HierarchyItem, kind: ItemKind, parent?: HierarchyItem): HierarchyItem {
  const next = { ...item, kind, path: kind === "Menu page" ? item.path : "", icon: kind === "Action" ? null : item.icon };
  if (parent && parentIssue(parent, next, new Set())) next.parentId = null;
  return next;
}

export function hierarchyErrors(item: HierarchyItem, all: HierarchyItem[], descendants: ReadonlySet<string>) {
  const fields: Record<string, string> = {};
  const code = item.code.trim().toLowerCase();
  const others = all.filter(row => row.id !== item.id);
  if (others.some(row => row.code.toLowerCase() === code)) fields.code = "This code already exists.";
  if (item.kind === "Menu page" && others.some(row => row.kind === "Menu page" && row.path === item.path.trim())) {
    fields.path = "This route is already in use.";
  }
  const parent = all.find(row => row.id === item.parentId);
  const message = item.parentId && (!parent || parentIssue(parent, item, descendants)) ? "Choose an available parent." :
    item.kind === "Action" && !parent ? "Choose a page for this action." : undefined;
  return { fields, message };
}

function department(id: string, label: string, parentId: string | null, manager: string, enabled = true): HierarchyItem {
  return { ...newItem("Department", parentId), id, label, manager, code: id.toUpperCase(), enabled };
}

export const departments = [
  department("hq", "Head office", null, "mertcan"),
  department("product", "Product team", "hq", "aspen.lubin"),
  department("design", "Design", "product", "kianna.vaccaro"),
  department("research", "User research", "product", "livia.saris"),
  department("eng", "Engineering", "hq", "john.clarkson"),
  department("platform", "Platform engineering", "eng", "jaydon.aminoff"),
  department("web", "Frontend team", "eng", "robin.jones"),
  department("qa", "Quality assurance", "eng", "nora.ahmed"),
  department("growth", "Growth team", null, "alex.chen"),
  department("marketing", "Marketing team", "growth", "maria.lubin"),
  department("support", "Support team", "growth", "ann.press"),
  department("ops", "Operations team", "growth", "drew.palmer", false),
];

function menu(id: string, label: string, kind: ItemKind, parentId: string | null, icon: string | null,
  path = "", enabled = true): HierarchyItem {
  return { ...newItem(kind, parentId), id, code: id, label, icon, path, enabled };
}

export const menus = [
  menu("workspace", "Workspace", "Directory", null, "apps"),
  menu("workspace.home", "Overview", "Menu page", "workspace", "home", "/dashboard"),
  menu("workspace.calendar", "Calendar", "Menu page", "workspace", "calendar", "/calendar"),
  menu("admin", "Enterprise management", "Directory", null, "building"),
  menu("admin.organization", "Organization", "Directory", "admin", "team"),
  menu("admin.users", "User management", "Menu page", "admin.organization", "user", "/enterprise/users"),
  menu("admin.users.create", "Add user", "Action", "admin.users", null),
  menu("admin.users.edit", "Edit user", "Action", "admin.users", null),
  menu("admin.departments", "Department management", "Menu page", "admin.organization", "team", "/enterprise/departments"),
  menu("admin.menus", "Menu management", "Menu page", "admin", "menu", "/enterprise/menus"),
  menu("admin.dictionaries", "Dictionary management", "Menu page", "admin", "book", "/enterprise/dictionaries"),
  menu("admin.audit", "Audit logs", "Menu page", "admin", "archive", "/audit", false),
];
