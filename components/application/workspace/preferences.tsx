"use client";

import { useState } from "react";
import { RiRestartLine } from "@remixicon/react";
import { NavigationLayoutPicker } from "@/components/application/dashboard/navigation-layout-picker";
import { Button } from "@/components/base/buttons/button";
import { CheckCard } from "@/components/base/check-card/check-card";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { defaultWorkspacePreferences, type WorkspacePreferences } from "./model";

export type { WorkspacePreferences } from "./model";
export { defaultWorkspacePreferences } from "./model";

export function WorkspaceDensity({ value, onChange, label, comfortable, compact, isDisabled }: {
  value: WorkspacePreferences["density"];
  onChange: (value: WorkspacePreferences["density"]) => void;
  label: string;
  comfortable: string;
  compact: string;
  isDisabled?: boolean;
}) {
  return <CheckCard isDisabled={isDisabled} label={label} value={value} onChange={key => onChange(key === "compact" ? key : "comfortable")}
    options={[{ id: "comfortable", label: comfortable }, { id: "compact", label: compact }]} />;
}

export function PreferenceDrawer({ isOpen, ...props }: {
  isOpen: boolean; onOpenChange: (open: boolean) => void; value: WorkspacePreferences;
  defaults?: WorkspacePreferences; onPreview: (next: WorkspacePreferences) => void; onSave: (next: WorkspacePreferences) => void;
}) {
  return isOpen ? <PreferenceEditor {...props} /> : null;
}

function PreferenceEditor({ value, defaults = defaultWorkspacePreferences, onPreview, onSave, onOpenChange }:
  Omit<Parameters<typeof PreferenceDrawer>[0], "isOpen">) {
  const t = useTranslate();
  const [original] = useState(value);
  const [draft, setDraft] = useState(value);
  function edit(patch: Partial<WorkspacePreferences>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    onPreview(next);
  }
  function cancel() {
    onPreview(original);
    onOpenChange(false);
  }
  return <Drawer placement="end" isOpen onOpenChange={open => { if (!open) cancel(); }}>
    <DrawerHeader title={t("Workspace preferences")} closeLabel={t("Close preferences")} />
    <DrawerBody>
      <div className="@container grid min-w-0 grid-cols-1 gap-5 p-1">
        <section className="grid min-w-0 grid-cols-1 gap-2">
          <h3 className="text-body-medium text-text-primary">{t("Navigation layout")}</h3>
          <NavigationLayoutPicker value={draft.layout} onChange={layout => edit({ layout })} />
        </section>
        <WorkspaceDensity label={t("Interface density")} value={draft.density} onChange={density => edit({ density })}
          comfortable={t("Comfortable")} compact={t("Compact")} />
        <Checkbox isSelected={draft.showTabs} onChange={showTabs => edit({ showTabs })}>{t("Workspace tabs")}</Checkbox>
        <Checkbox isSelected={draft.showBreadcrumbs} onChange={showBreadcrumbs => edit({ showBreadcrumbs })}>{t("Breadcrumb")}</Checkbox>
        <Checkbox isSelected={draft.showFavorites} onChange={showFavorites => edit({ showFavorites })}>{t("Favorites")}</Checkbox>
      </div>
    </DrawerBody>
    <DrawerFooter className="flex-row flex-wrap">
      <Button size="small" variant="ghost" leadingIcon={RiRestartLine} className="me-auto" onClick={() => edit(defaults)}>{t("Reset")}</Button>
      <Button size="small" variant="secondary" onClick={cancel}>{t("Cancel")}</Button>
      <Button size="small" onClick={() => { onSave(draft); onOpenChange(false); }}>{t("Save")}</Button>
    </DrawerFooter>
  </Drawer>;
}
