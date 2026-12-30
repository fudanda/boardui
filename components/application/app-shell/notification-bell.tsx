"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useRouter } from "next/navigation";
import { useStarterBase } from "./starter-routes";
import { useInbox } from "./inbox";
import { RiNotificationLine } from "@remixicon/react";
import { useRef, useState } from "react";
import { Dialog, Popover } from "react-aria-components";

import { STARTER_NOTIFICATIONS } from "@/components/application/app-shell/starter-notifications";
import {
  NotificationCenter,
  type NotificationCenterItem,
} from "@/components/application/notification-center/notification-center";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { useDismissOnOutsidePress } from "@/utils/use-dismiss-on-outside-press";

/** The header's bell: unread count on the glyph, the notification center in a popover. */
export function NotificationBell({
  notifications = STARTER_NOTIFICATIONS,
  onNavigate,
}: {
  notifications?: NotificationCenterItem[];
  onNavigate?: (href: string) => void;
} = {}) {
  const t = useTranslate();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const base = useStarterBase();
  const { read, markRead } = useInbox();
  const messages = notifications.map(item => read.has(item.id) ? { ...item, unread: false } : item);
  const unread = messages.filter(item => item.unread).length;

  useDismissOnOutsidePress(isOpen, () => setIsOpen(false), [triggerRef, popoverRef]);

  return (
    <>
      <span className="group relative inline-flex">
        <Button
          variant="ghost"
          className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover active:bg-background-tertiary-default"
          iconOnly
          ref={triggerRef}
          leadingIcon={RiNotificationLine}
          size="medium"
          aria-label={t("Notifications")}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          onClick={() => setIsOpen((open) => !open)}
        />
        {unread > 0 && (
          <Counter className="pointer-events-none absolute top-0 end-0 size-4 rounded-full bg-foreground-icon-error p-0 text-caption-2-medium text-text-white">
            {unread}
          </Counter>
        )}
      </span>
      <Popover
        ref={popoverRef}
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom end"
        offset={8}
        isNonModal
        className="z-50 w-[440px] max-w-[calc(100vw-24px)] outline-none"
      >
        <Dialog aria-label={t("Notifications")} className="outline-none">
          <NotificationCenter notifications={messages}
            onMarkAllRead={() => markRead(messages.filter(item => item.unread).map(item => item.id))}
            onAction={(id, path) => {
              markRead([id]);
              if (notifications === STARTER_NOTIFICATIONS) {
                setIsOpen(false);
                if (onNavigate) onNavigate(base + path);
                else router.push(base + path);
              }
            }} />
        </Dialog>
      </Popover>
    </>
  );
}
