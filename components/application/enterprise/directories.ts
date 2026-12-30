import { sampleTeam } from "../team-members/sample-team";

export const dictionaries = [
  { id: "order_status", label: "Order status", area: "Orders", values: ["Pending", "Processing", "Shipped", "Completed", "Cancelled", "Refunded"] },
  { id: "ticket_priority", label: "Ticket priority", area: "Support", values: ["Low", "Normal", "High", "Urgent"] },
  { id: "task_status", label: "Task status", area: "Project board", values: ["Pending", "In progress", "Completed", "Archived"] },
  { id: "device_type", label: "Device type", area: "Online sessions", values: ["Desktop", "Mobile", "Tablet", "Unknown"] },
  { id: "account_role", label: "Account role", area: "User management", values: ["Owner", "Admin", "Member", "Viewer"] },
  { id: "billing_status", label: "Invoice status", area: "Billing", values: ["Draft", "Pending", "Paid", "Refunded"] },
  { id: "access_scope", label: "Access scope", area: "Projects", values: ["Private", "Team", "Public"] },
  { id: "contact_method", label: "Contact method", area: "Contact details", values: ["Email", "Phone"] },
  { id: "session_status", label: "Session status", area: "Online sessions", values: ["Recently active", "Idle"] },
  { id: "membership", label: "Membership status", area: "Team members", values: ["Enabled", "Invited", "Deactivated"] },
  { id: "notice_channel", label: "Notification channel", area: "Notifications", values: ["Email", "SMS", "In-app"] },
  { id: "payment_status", label: "Payment status", area: "Finance", values: ["Pending", "Paid", "Refunded", "Cancelled"] },
];

const departments = [
  ["Product", "Product team"], ["Engineering", "Engineering"], ["Design", "Design"],
  ["Operations", "Operations team"], ["Marketing", "Marketing team"], ["Support", "Support team"],
];

export const groups = [
  { id: "all", label: "All users", people: sampleTeam },
  ...departments.map(([id, label]) => ({ id, label, people: sampleTeam.filter(p => p.teams.includes(id)) })),
  { id: "unassigned", label: "Unassigned", people: sampleTeam.filter(p => !p.teams.length) },
];
