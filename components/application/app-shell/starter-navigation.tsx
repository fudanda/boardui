"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { NavigationHost, type NavigationLinkProps } from "@/components/foundations/navigation/navigation-host";

const Settings = dynamic(() => import("@/components/application/settings/settings-modal").then(module => module.SettingsModal));

function StarterLink(props: NavigationLinkProps) {
  return <Link prefetch={false} {...props} />;
}

export function StarterNavigation({ children }: { children: ReactNode }) {
  return <NavigationHost pathname={usePathname() ?? "/"} link={StarterLink} settings={Settings}>{children}</NavigationHost>;
}
