import type { Person } from "./team";

const names = [
  "Mertcan", "John Clarkson", "Aspen Lubin", "Michael Ekstrom", "Kianna Vaccaro",
  "Livia Saris", "Jaydon Aminoff", "Maria Lubin", "Ann Press", "Drew Palmer",
  "Ray Li", "Nora Ahmed", "Avery Stone", "Hugo Silva", "Maya Kim", "Amal Shah",
  "Ellis Hart", "Emi Mori", "Alex Chen", "Robin Jones", "Theo King", "Iris Ng",
  "Luca Diaz", "Remy Scott", "Evan Cole", "Jules Bell",
];
const teams = ["Product", "Engineering", "Design", "Operations", "Marketing", "Support"];
const activity = ["Active now", "12 min ago", "1 hour ago", "3 hours ago", "Yesterday", "2 days ago", "1 week ago"];

export const sampleTeam: Person[] = names.map((name, i) => ({
  name,
  email: name.toLowerCase().replace(" ", ".") + "@example.com",
  photo: i >= 1 && i <= 8 ? "/avatars/" + name.toLowerCase().replace(" ", "-") + ".webp" : undefined,
  role: i === 0 ? "Owner" : i <= 3 || i === 12 ? "Admin" : i % 6 === 2 ? "Viewer" : "Member",
  status: i < 24 ? "Members" : "Deactivated",
  teams: i === 0 || i === 2 ? [teams[i], "Engineering"] : [teams[i % teams.length]],
  activity: i < 24 ? activity[i % activity.length] : "Last month",
  twoFactor: i % 4 !== 3,
}));

sampleTeam.push(
  { name: "", email: "kai@example.com", role: "Member", status: "Invited", teams: ["Engineering"], activity: "1 hour ago", twoFactor: false },
  { name: "", email: "bea@example.com", role: "Admin", status: "Invited", teams: ["Design"], activity: "2 days ago", twoFactor: false },
  { name: "", email: "val@example.com", role: "Viewer", status: "Invited", teams: [], activity: "5 days ago", twoFactor: false },
);

const originalNames = new Map(sampleTeam.map(person => [person.email, person.name]));

export function memberName(person: Person, translate: (name: string) => string) {
  return originalNames.get(person.email) === person.name ? translate(person.name) : person.name;
}
