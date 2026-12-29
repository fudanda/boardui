"use client";

import { RiRestartLine } from "@remixicon/react";
import { SettingsAppearance } from "@/components/application/settings/settings-appearance";
import { cancelThemeTransition } from "@/components/application/theme/theme-toggle";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { useAppearance } from "@/components/foundations/appearance/provider";

export function PreferencesDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const appearance = useAppearance();
  return <Drawer placement="end" isOpen={open} onOpenChange={onOpenChange}
    overlayClassName="[--bui-drawer-width:30rem]">
    <DrawerHeader title="Preferences" closeLabel="Close preferences" />
    <DrawerBody><SettingsAppearance preferences /></DrawerBody>
    <DrawerFooter className="flex-row items-center justify-between sm:justify-between">
      <Button variant="ghost" leadingIcon={RiRestartLine} onClick={() => {
        cancelThemeTransition();
        appearance.reset();
      }}>Reset appearance</Button>
      <Button onClick={() => onOpenChange(false)}>Done</Button>
    </DrawerFooter>
  </Drawer>;
}
