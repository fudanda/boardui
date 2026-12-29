"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Keep demo read receipts across client navigation, without persisting account data.
function useReadReceipts() {
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  function markRead(ids: string[]) {
    setRead(previous => new Set([...previous, ...ids]));
  }
  return { read, markRead };
}

const Inbox = createContext<ReturnType<typeof useReadReceipts> | null>(null);

export function InboxProvider({ children }: { children: ReactNode }) {
  return <Inbox.Provider value={useReadReceipts()}>{children}</Inbox.Provider>;
}

export function useInbox() {
  const shared = useContext(Inbox);
  const local = useReadReceipts();
  return shared ?? local;
}
