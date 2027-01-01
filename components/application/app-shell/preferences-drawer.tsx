"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import type { ReactNode } from "react";
import { PreferencePanel, type PreferencePanelProps } from "@/components/application/workspace/preference-panel";

import { RiRestartLine } from "@remixicon/react";
import { SettingsAppearance } from "@/components/application/settings/settings-appearance";
import { cancelThemeTransition } from "@/components/application/theme/theme-toggle";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { useAppearance } from "@/components/foundations/appearance/provider";

export interface PreferencesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  closeLabel?: string;
  /** Controlled fields use host policy and persistence. Omit for the site defaults. */
  panel?: PreferencePanelProps;
  footer?: ReactNode;
}

export function PreferencesDrawer({ open, onOpenChange, title, closeLabel, panel, footer }: PreferencesDrawerProps) {
  const t = useTranslate();
  const appearance = useAppearance();
  return <Drawer placement="end" isOpen={open} onOpenChange={onOpenChange}
    overlayClassName="[--fanoquench-ui-drawer-width:30rem]">
    <DrawerHeader title={title ?? t("Preferences")} closeLabel={closeLabel ?? t("Close preferences")} />
    {panel ? <PreferencePanel {...panel} /> : <DrawerBody><SettingsAppearance preferences /></DrawerBody>}
    <DrawerFooter className="flex-row flex-wrap items-center justify-between sm:justify-between">
      {footer ?? <>
      {!panel && <Button variant="ghost" leadingIcon={RiRestartLine} onClick={() => {
        cancelThemeTransition();
        appearance.reset();
      }}>{t("Reset appearance")}</Button>}
      <Button onClick={() => onOpenChange(false)}>{t("Done")}</Button>
      </>}
    </DrawerFooter>
  </Drawer>;
}
