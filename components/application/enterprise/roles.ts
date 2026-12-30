import type { ScopeValue } from "@/components/application/organization/model";

export type RoleRecord = {
  id: string;
  label: string;
  members: string[];
  menus: string[];
  permissions: string[];
  scope: ScopeValue;
  locked?: boolean;
};

export const initialRoles: RoleRecord[] = [
  { id: "review", label: "User reviewer", members: ["john.clarkson@example.com", "ann.press@example.com"],
    menus: ["admin.users.edit"], permissions: ["report.read"], scope: { mode: "inherit" } },
  { id: "support", label: "Support lead", members: ["aspen.lubin@example.com", "kianna.vaccaro@example.com", "maria.lubin@example.com"],
    menus: ["workspace", "workspace.home", "workspace.calendar"], permissions: ["ticket.read", "ticket.edit"],
    scope: { mode: "specific", departments: ["support", "marketing"] } },
  { id: "analyst", label: "Report analyst", members: ["robin.jones@example.com"],
    menus: ["workspace.home"], permissions: ["report.read", "report.export"], scope: null },
  { id: "system", label: "System auditor", members: ["john.clarkson@example.com"],
    menus: ["admin.audit"], permissions: ["audit.export"], scope: { mode: "all" }, locked: true },
];

export function setUserRoles(roles: RoleRecord[], user: string, keys: readonly string[]) {
  return roles.map(role => {
    if (role.locked || role.members.includes(user) === keys.includes(role.id)) return role;
    const members = keys.includes(role.id) ? [...role.members, user] : role.members.filter(id => id !== user);
    return { ...role, members };
  });
}

export function scopeValid(scope: ScopeValue) {
  return scope?.mode !== "specific" || !!scope.departments?.length;
}
