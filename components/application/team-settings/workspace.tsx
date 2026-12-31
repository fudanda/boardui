"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { sampleTeam } from "@/components/application/team-members/sample-team";
import { seats } from "@/components/application/team-members/team";
import { BILLING_ACCOUNT, CURRENT_SUBSCRIPTION, INVOICES, INVOICE_STATUS } from "@/components/application/settings/settings-billing-data";
import { defaultMatrix } from "./model";

function initialWorkspace() {
  return {
    people: sampleTeam,
    company: {
      name: "FanoQuench team", slug: "fanoquench-team", logo: "", industry: "Software", size: "11–50",
      street: "241 Keizersgracht", city: "Amsterdam", postal: "1016 EA", country: "Netherlands",
      tax: "NL000000000B01", language: "English", zone: "Europe/Amsterdam", week: "Monday",
      transfer: "", deletion: false,
    },
    account: {
      name: sampleTeam[0].name, email: sampleTeam[0].email, photo: "", job: "Product designer",
      zone: "Europe/Istanbul", passwordChanged: false, twoFactor: true,
      passkeys: ["MacBook Pro", "Phone"], sessions: ["Safari on iOS", "Desktop on Windows", "Firefox on Linux"],
      linked: ["Google"], deletion: false, exportRequested: false, authenticator: "Authenticator app",
    },
    notifications: {
      matrix: defaultMatrix(), push: true, channel: "#board-alerts", digest: "Weekly", day: "Monday",
      quiet: true, start: "22:00", end: "08:00", sound: "Chime",
    },
    integrations: {
      connections: { Slack: "FanoQuench team", GitHub: "fanoquench-ui", Figma: "Design", "Google Drive": "Team files", Okta: "FanoQuench team" } as Record<string, string>,
      keys: [{ name: "Demo export", scope: "Read", suffix: "4f2a" }],
      hooks: [
        { url: "https://example.com/events", event: "All events", status: "Healthy" },
        { url: "https://example.org/billing", event: "Invoice paid", status: "Failing" },
      ],
    },
    billing: {
      seats, ...CURRENT_SUBSCRIPTION, cancelled: false, card: "Visa •••• 4242",
      extra: 0, receipts: true, topUp: false, email: BILLING_ACCOUNT.billingEmail,
      invoices: INVOICES.map(row => ({ id: row.number, date: row.iso, amount: row.amount, status: INVOICE_STATUS[row.status].label })),
    },
  };
}

type Workspace = ReturnType<typeof initialWorkspace>;
type Update = <K extends keyof Workspace>(key: K, value: (previous: Workspace[K]) => Workspace[K]) => void;
const Context = createContext<{ data: Workspace; update: Update } | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(initialWorkspace);
  const update: Update = (key, value) => setData(previous => ({ ...previous, [key]: value(previous[key]) }));
  return <Context.Provider value={{ data, update }}>{children}</Context.Provider>;
}

/** Outside /settings the starter has no authenticated session. */
export function useDemoAccount() {
  return useContext(Context)?.data.account ?? sampleTeam[0];
}

export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Settings must be rendered inside WorkspaceProvider");
  return value;
}

export function useSection<K extends Exclude<keyof Workspace, "people">>(key: K) {
  const { data, update } = useWorkspace();
  function patch(changes: Partial<Workspace[K]>) {
    update(key, previous => ({ ...previous, ...changes }));
  }
  return [data[key], patch] as const;
}
