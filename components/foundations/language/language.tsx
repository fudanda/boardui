"use client";

import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { TemplateCopyProvider } from "@/components/foundations/template-copy/template-copy";
import { defaultLocale, localeKey, readLocale, translateChinese, type SiteLocale } from "./messages";

const Language = createContext<SiteLocale>(defaultLocale);
const changeEvent = "fanoquench-ui:language-change";
let temporary: SiteLocale | undefined;

function currentLocale() {
  if (temporary) return temporary;
  try { return readLocale(localStorage.getItem(localeKey)); } catch { return defaultLocale; }
}

export function setSiteLocale(locale: SiteLocale) {
  try {
    localStorage.setItem(localeKey, locale);
    temporary = undefined;
  } catch {
    temporary = locale;
  }
  window.dispatchEvent(new Event(changeEvent));
}

function subscribe(listener: () => void) {
  const sync = (event: StorageEvent) => {
    if (event.key === localeKey || event.key === null) {
      temporary = undefined;
      listener();
    }
  };
  window.addEventListener("storage", sync);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(changeEvent, listener);
  };
}

const unchanged = <T,>(value: T) => value;
const serverLocale = () => defaultLocale;
export const useSiteLocale = () => useContext(Language);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, currentLocale, serverLocale);
  const chinese = locale === "zh-CN";
  const pathname = usePathname();
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const authPage = pathname === "/login" ? "Sign in" : pathname === "/signup" ? "Sign up" : undefined;

  return <Language.Provider value={locale}>
    <DirectionProvider locale={locale}>
      <TemplateCopyProvider translate={chinese ? translateChinese : unchanged} render={chinese ? undefined : unchanged}>
        {authPage && <title>{(chinese ? translateChinese(authPage) : authPage) + " · FanoQuench UI"}</title>}
        {children}
      </TemplateCopyProvider>
    </DirectionProvider>
  </Language.Provider>;
}
