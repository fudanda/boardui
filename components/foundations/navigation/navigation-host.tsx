"use client";

import { createContext, useContext, type ComponentProps, type ComponentType, type ReactNode } from "react";

export type NavigationLinkProps = Omit<ComponentProps<"a">, "href"> & { href: string };
type Host = {
  pathname?: string;
  link?: ComponentType<NavigationLinkProps>;
  settings?: ComponentType<{ isOpen: boolean; onClose: () => void; planArtSrc?: string; billingHref?: string }>;
};

const NavigationContext = createContext<Host>({});

export function NavigationHost({ children, ...options }: Host & { children: ReactNode }) {
  const parent = useContext(NavigationContext);
  return <NavigationContext.Provider value={{ ...parent, ...options }}>{children}</NavigationContext.Provider>;
}

export function useNavigationHost() {
  return useContext(NavigationContext);
}

export function NavigationLink(props: NavigationLinkProps) {
  const { link: Link = "a" } = useNavigationHost();
  return <Link {...props} />;
}
