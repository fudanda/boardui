import type { ReactNode } from "react";
import { WorkspaceProvider } from "@/components/application/team-settings/workspace";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
