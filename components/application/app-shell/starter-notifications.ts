import { RiCustomerServiceLine, RiCalendarLine, RiShieldCheckLine } from "@remixicon/react";

import type { NotificationCenterItem } from "@/components/application/notification-center/notification-center";

/** Demo actions link to existing admin pages relative to the starter base. */
export const STARTER_NOTIFICATIONS: NotificationCenterItem[] = [
  {
    id: "mention-notes",
    category: "mentions",
    group: "Today",
    title: "Livia mentioned you",
    description: "Can you check the launch tasks on the project board?",
    timestamp: "2m",
    unread: true,
    avatar: { initials: "LS", alt: "Livia Saris", color: "pink" },
    actions: [{ id: "/project-board", label: "Open board", variant: "secondary" }],
  },
  {
    id: "ticket-queue",
    category: "system",
    group: "Today",
    title: "New support tickets",
    description: "Check the queue for conversations waiting for a reply.",
    timestamp: "18m",
    unread: true,
    status: "success",
    icon: RiCustomerServiceLine,
    actions: [{ id: "/settings/support", label: "View tickets", variant: "secondary" }],
  },
  {
    id: "calendar-update",
    category: "activity",
    group: "Today",
    title: "Team calendar updated",
    description: "Review the schedule for upcoming meetings and events.",
    timestamp: "1h",
    unread: true,
    icon: RiCalendarLine,
    actions: [{ id: "/calendar", label: "View calendar", variant: "primary" }],
  },
  {
    id: "sign-in",
    category: "system",
    group: "Yesterday",
    title: "New sign-in",
    description: "Review recent sessions in account security.",
    timestamp: "1d",
    status: "information",
    icon: RiShieldCheckLine,
    actions: [{ id: "/settings/account/security", label: "Review sessions", variant: "secondary" }],
  },
  {
    id: "mention-launch",
    category: "mentions",
    group: "Yesterday",
    title: "Aspen mentioned you",
    description: "The launch checklist is done on my side. Anything left from yours?",
    timestamp: "1d",
    avatar: { initials: "AL", alt: "Aspen Lubin", color: "blue" },
  },
];

export const STARTER_UNREAD_COUNT = STARTER_NOTIFICATIONS.filter((item) => item.unread).length;
