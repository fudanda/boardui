"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Textarea } from "@/components/base/textarea/textarea";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import {
  RiDownloadCloud2Line,
  RiGitPullRequestLine,
  RiShieldCheckLine,
  RiUserAddLine,
} from "@remixicon/react";
import {
  NotificationCenter,
  type NotificationCenterItem,
} from "@/components/application/notification-center/notification-center";

const notifications: NotificationCenterItem[] = [
  {
    id: "mention-notes",
    category: "mentions",
    group: "Today",
    title: "Livia mentioned you",
    description: "Can you review the new empty state before we ship the dashboard?",
    timestamp: "2m",
    unread: true,
    avatar: { src: "/avatars/livia-saris.webp", alt: "Livia Saris" },
    actions: [
      { id: "reply", label: "Reply", variant: "primary" },
      { id: "view", label: "View thread", variant: "secondary" },
    ],
  },
  {
    id: "backup-ready",
    category: "system",
    group: "Today",
    title: "Workspace backup is ready",
    description: "The July 23 backup finished successfully and is ready to download.",
    timestamp: "18m",
    unread: true,
    status: "success",
    icon: RiDownloadCloud2Line,
    actions: [{ id: "download", label: "Download", variant: "secondary" }],
  },
  {
    id: "project-invite",
    category: "activity",
    group: "Today",
    title: "You joined Project Sea",
    description: "Maria added you as an editor. You now have access to all project files.",
    timestamp: "1h",
    unread: true,
    icon: RiUserAddLine,
    status: "information",
  },
  {
    id: "pull-request",
    category: "mentions",
    group: "Earlier this week",
    title: "Jaydon requested your review",
    description: "Pull request #284 updates the notification preferences flow.",
    timestamp: "Mon",
    avatar: { src: "/avatars/jaydon-aminoff.webp", alt: "Jaydon Aminoff" },
    actions: [{ id: "review", label: "Review changes", variant: "secondary" }],
  },
  {
    id: "security-check",
    category: "system",
    group: "Earlier this week",
    title: "Security check completed",
    description: "No exposed credentials or vulnerable dependencies were found.",
    timestamp: "Sun",
    status: "success",
    icon: RiShieldCheckLine,
  },
  {
    id: "deploy-failed",
    category: "system",
    group: "Earlier this week",
    title: "Preview deployment failed",
    description: "The build stopped while validating the application routes.",
    timestamp: "Sat",
    unread: true,
    status: "error",
    icon: RiGitPullRequestLine,
    actions: [
      { id: "retry", label: "Retry", variant: "primary" },
      { id: "logs", label: "View logs", variant: "secondary" },
    ],
  },
];

export function NotificationCenterDemo() {
  const t = useTranslate();
  const [items, update] = useState(notifications);
  const [active, open] = useState<{ item: NotificationCenterItem; action: string }>();
  const [draft, change] = useState("");
  const [replies, reply] = useState<string[]>([]);

  function handle(id: string, action: string) {
    const item = items.find(row => row.id === id);
    if (!item) return;
    const next = items.map(row => row.id === id ? { ...row, unread: false } : row);
    if (action === "retry") {
      update(next.map(row => row.id === id ? {
        ...row, title: "Demo retry succeeded", description: "The sample routes passed validation.",
        status: "success", actions: row.actions?.filter(button => button.id !== "retry"),
      } : row));
      return;
    }
    update(next);
    if (action === "download") {
      const backup = next.map(({ id, category, title, description, status, unread }) => ({
        id, category, title, description, status, unread: !!unread,
        replies: id === "mention-notes" ? replies : undefined,
      }));
      const file = new Blob([JSON.stringify({ demo: true, notifications: backup }, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "demo-notifications.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } else {
      open({ item, action });
    }
  }

  return <>
    <NotificationCenter notifications={items} onAction={handle}
      onMarkAllRead={() => update(rows => rows.map(row => ({ ...row, unread: false })))} />
    {active && <Modal size="sm" isOpen onOpenChange={value => { if (!value) open(undefined); }}>
      <ModalHeader title={t(active.item.title)} description={t(active.item.description)} />
      <ModalBody>
        <div className="grid min-w-0 gap-3 text-body-regular wrap-anywhere text-text-secondary">
          {active.action === "logs" && <code dir="ltr">{active.item.status === "success"
            ? "validate-routes · OK" : "validate-routes · ERROR · /preview"}</code>}
          {active.action === "review" && <p>+ {t("Weekly digest enabled for mentions")}</p>}
          {active.item.id === "mention-notes" && <>
            <p>{t("Local replies stay in this preview.")}</p>
            {replies.map((message, index) => <bdi key={index}>{message}</bdi>)}
            {active.action === "reply" && <Textarea label={t("Reply")} value={draft} onChange={change} />}
          </>}
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={() => open(undefined)}>{t("Close")}</Button>
        {active.action === "reply" && <Button disabled={!draft.trim()} onClick={() => {
          reply(messages => [...messages, draft.trim()]);
          change("");
          open({ ...active, action: "view" });
        }}>{t("Send reply")}</Button>}
      </ModalFooter>
    </Modal>}
  </>;
}
