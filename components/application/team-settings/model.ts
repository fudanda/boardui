export const channels = ["Email", "Push", "Slack"] as const;
export type Channel = typeof channels[number];
export const events = [
  ["Workspace", "New member joins", "An invitation is accepted."],
  ["Workspace", "Role changes", "A teammate gets a different role."],
  ["Billing", "Invoice paid", "A payment goes through."],
  ["Billing", "Payment failed", "A payment needs attention."],
  ["Billing", "Usage reaches 80%", "Credits are running low."],
  ["Projects", "Mentions", "A teammate mentions you."],
  ["Projects", "Assigned to you", "A ticket moves to your queue."],
  ["Projects", "Comments on tickets", "A new reply arrives."],
  ["Security", "New sign-in", "Email is always on for this event."],
  ["Security", "API key created", "A workspace key is issued."],
] as const;

export function defaultMatrix() {
  return Object.fromEntries(events.map(([group, name]) => [name, {
    Email: true, Push: group !== "Billing", Slack: group !== "Security",
  }]));
}

export function canToggle(name: string, channel: Channel, slack: boolean, push: boolean) {
  if (channel === "Email") return name !== "New sign-in";
  return channel === "Slack" ? slack : push;
}

export function quietAt(time: string, start: string, end: string) {
  return start < end ? time >= start && time < end : time >= start || time < end;
}

export const apps = [
  ["Slack", "Communication", "Send ticket alerts to a channel."],
  ["Microsoft Teams", "Communication", "Share updates in team chats."],
  ["Discord", "Communication", "Publish release announcements."],
  ["GitHub", "Engineering", "Connect pull requests to tickets."],
  ["GitLab", "Engineering", "Follow merge requests and pipelines."],
  ["Issue tracker", "Engineering", "Sync tasks with engineering."],
  ["Figma", "Design", "Preview designs in tickets."],
  ["Notion", "Design", "Keep project notes with your work."],
  ["Google Drive", "Storage", "Link documents and folders."],
  ["Dropbox", "Storage", "Back up workspace exports."],
  ["Okta", "Security", "Manage team provisioning."],
  ["Auth0", "Security", "Connect a sign-in provider."],
] as const;

export function validEndpoint(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateField(key: string, value: string) {
  if (!value && key !== "tax") return "Enter a value.";
  if (value.length > 100) return "Use 100 characters or fewer.";
  if (key === "slug" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) return "Use lowercase letters, numbers and single hyphens.";
  if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
  if (key === "tax" && value && !/^[a-z0-9][a-z0-9 -]{3,29}$/i.test(value)) return "Use 4–30 letters, digits, spaces or hyphens.";
  return "";
}

// Member splits are demo allocations of the same model usage shown in the billing modal.
export function groupedUsage(by: "model" | "member", usage: { model: string; credits: number }[]) {
  const groups = new Map<string, number>();
  const members = ["Mertcan", "John", "Aspen"];
  usage.forEach(({ model, credits }, index) => {
    const key = by === "model" ? model : members[index % members.length];
    groups.set(key, (groups.get(key) ?? 0) + credits);
  });
  return [...groups.entries()].sort((a, b) => b[1] - a[1]);
}
