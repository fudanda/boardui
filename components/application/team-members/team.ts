export const roles = ["Admin", "Member", "Viewer"] as const;
export type Role = (typeof roles)[number];
export type Status = "Members" | "Invited" | "Deactivated";

export interface Person {
  email: string;
  name: string;
  photo?: string;
  role: Role | "Owner";
  status: Status;
  teams: string[];
  activity: string;
  twoFactor: boolean;
  resends?: number;
}

export const seats = 30;
export const pageSize = 10;

export function counts(people: Person[], capacity = seats) {
  const active = people.filter(p => p.status === "Members");
  const invited = people.filter(p => p.status === "Invited").length;
  return {
    Members: active.length,
    Invited: invited,
    Deactivated: people.length - active.length - invited,
    admins: active.filter(p => p.role === "Admin").length,
    available: capacity - active.length,
  };
}

export function results(people: Person[], status: Status, role: string, search: string, page: number, displayName = (person: Person) => person.name) {
  const term = search.trim().toLowerCase();
  const matches = people.filter(p => p.status === status && (role === "All roles" || role === p.role)
    && (p.name.toLowerCase().includes(term) || displayName(p).toLowerCase().includes(term) || p.email.toLowerCase().includes(term)));
  const pages = Math.ceil(matches.length / pageSize);
  const current = Math.max(1, Math.min(page, pages));
  return { matches, pages, current, rows: matches.slice((current - 1) * pageSize, current * pageSize) };
}

export function inviteError(input: string, people: Person[]) {
  const seen = new Set<string>();
  for (const address of input.split(",")) {
    const email = address.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email)) {
      return "Enter a valid email address for each person.";
    }
    if (seen.has(email)) return "Enter each address only once.";
    const existing = people.find(p => p.email.toLowerCase() === email);
    if (existing?.status === "Invited") return "An invitation is already pending for " + email + ".";
    if (existing?.status === "Deactivated") return "Reactivate " + email + " in Deactivated instead.";
    if (existing) return email + " is already a member.";
    seen.add(email);
  }
  return "";
}

export type TeamAction =
  | { type: "invite"; addresses: string; role: Role }
  | { type: "role"; email: string; role: Role }
  | { type: "deactivate" | "reactivate" | "remove" | "revoke" | "resend"; email: string };

// This demo is managed by its owner. A production API must authorize each action independently.
export function updateTeam(people: Person[], action: TeamAction, capacity = seats): Person[] {
  if (action.type === "invite") {
    const error = inviteError(action.addresses, people);
    if (error) throw new Error(error);
    const invites = action.addresses.split(",").map((address): Person => ({
      name: "", email: address.trim().toLowerCase(), role: action.role,
      status: "Invited", teams: [], activity: "Just now", twoFactor: false,
    }));
    return [...invites, ...people];
  }
  const target = people.find(p => p.email === action.email);
  if (!target || target.role === "Owner") throw new Error("This member cannot be changed.");
  const replace = (changes: Partial<Person>) => people.map(p => p === target ? { ...p, ...changes } : p);
  if (action.type === "role" && target.status !== "Deactivated") return replace({ role: action.role });
  if (target.status === "Invited") {
    if (action.type === "resend") return replace({ activity: "Just now", resends: (target.resends ?? 0) + 1 });
    if (action.type === "revoke") return people.filter(p => p !== target);
  } else {
    if (action.type === "remove") return people.filter(p => p !== target);
    if (action.type === "deactivate" && target.status === "Members") return replace({ status: "Deactivated" });
    if (action.type === "reactivate" && target.status === "Deactivated") {
      if (counts(people, capacity).available <= 0) throw new Error("No seats left. Free a seat before reactivating this member.");
      return replace({ status: "Members" });
    }
  }
  throw new Error("This action is unavailable. Check the current member status.");
}
