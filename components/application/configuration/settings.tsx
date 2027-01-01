"use client";

import { createPortal } from "react-dom";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { RiArrowRightSLine, RiLockLine, RiRefreshLine, type RemixiconComponentType } from "@remixicon/react";
import { MasterDetailLayout } from "@/components/application/page-layout/master-detail-layout";
import { ScrollRegion } from "@/components/application/page-layout/page-container";
import { SettingsCard as SettingsGroup } from "@/components/application/settings/settings-rows";
import { Button } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export interface SettingsModule {
  id: string;
  title: string;
  icon?: RemixiconComponentType;
  description?: string;
  status?: string;
  unavailableReason?: string;
}

export function SettingsCard({ item, selected, onSelect }: {
  item: SettingsModule; selected?: boolean; onSelect: (id: string) => void;
}) {
  const Icon = item.icon;
  return <Button variant="ghost" aria-current={selected || undefined} data-module={item.id}
    disabled={!!item.unavailableReason} onClick={() => onSelect(item.id)}
    className={cx("h-auto w-full justify-start rounded-xl p-3 text-start whitespace-normal [&_[data-slot=button-label]]:w-full [&_[data-slot=button-label]]:min-w-0",
      selected ? "bg-background-secondary-default text-text-primary" : "bg-transparent text-text-secondary",
      !!item.unavailableReason && "disabled:bg-transparent disabled:text-text-tertiary")}>
    <span className="flex w-full min-w-0 items-start gap-2.5">
      {Icon && <Icon aria-hidden className={cx("size-5 shrink-0", selected ? "text-accent-600" : "text-foreground-icon-secondary")} />}
      <span className="grid min-w-0 flex-1 gap-1 wrap-anywhere whitespace-normal">
        <span className="flex flex-wrap items-center gap-1.5 text-body-medium">
          {item.title}{item.status && <StatusTag>{item.status}</StatusTag>}
        </span>
        {(item.unavailableReason || item.description) && <span className="text-body-2-regular text-text-secondary">
          {item.unavailableReason || item.description}
        </span>}
      </span>
      {item.unavailableReason ? <RiLockLine aria-hidden className="size-4 shrink-0" /> :
        <RiArrowRightSLine aria-hidden className="size-4 shrink-0 rtl:rotate-180" />}
    </span>
  </Button>;
}

const FooterTarget = createContext<HTMLDivElement | null | undefined>(undefined);

/** Keep controls in the child form's context while placing them outside the scroll area.
 * Pass the form id to a submit button's form prop. */
export function SettingsFooter({ children }: { children: ReactNode }) {
  const target = useContext(FooterTarget);
  if (target === undefined) return <div className="flex min-w-0 flex-wrap justify-end gap-2">{children}</div>;
  return target && createPortal(children, target);
}

export interface SettingsLayoutProps {
  label: string;
  modules: readonly SettingsModule[];
  selectedKey: string;
  onSelectionChange: (key: string) => void;
  /** Call proceed after checking for unsaved edits. */
  beforeChange?: (proceed: () => void) => void;
  actions?: ReactNode;
  /** Optional search or scope controls above the list. */
  header?: ReactNode;
  /** Persistent actions outside the detail scroll region. */
  footer?: ReactNode;
  preferenceKey?: string;
  compactDetailOpen?: boolean;
  onBackToList?: () => void;
  onCompactChange?: (compact: boolean) => void;
  children: ReactNode;
}

export function SettingsLayout({ label, modules, selectedKey, onSelectionChange, beforeChange, actions, header, footer, preferenceKey, compactDetailOpen, onBackToList, onCompactChange, children }: SettingsLayoutProps) {
  const t = useTranslate();
  const [footerTarget, setFooterTarget] = useState<HTMLDivElement | null>(null);
  const [opened, setOpened] = useState(false);
  const current = modules.find(item => item.id === selectedKey);
  return <MasterDetailLayout selectedKey={current?.id ?? null} preferenceKey={preferenceKey}
    onCompactChange={onCompactChange} compactDetailOpen={compactDetailOpen ?? opened}
    onSelectionChange={id => { setOpened(true); onSelectionChange(id); }}
    onBackToList={() => {
      const back = () => { setOpened(false); onBackToList?.(); };
      if (beforeChange) beforeChange(back);
      else back();
    }}
    detailTitle={current?.title ?? label}
    actions={current && !current.unavailableReason ? actions : null}
    master={open => <nav aria-label={label} className="flex h-full min-h-0 flex-col rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-button-default bg-background-primary-default">
      {header && <div className="min-w-0 shrink-0 p-2 pb-0">{header}</div>}
      <ScrollRegion label={label} className="p-2">
        <div className="grid grid-cols-1 gap-1">
          {modules.map(item => <SettingsCard key={item.id} item={item} selected={selectedKey === item.id}
            onSelect={id => {
              if (beforeChange && id !== selectedKey) beforeChange(() => open(id));
              else open(id);
            }} />)}
        </div>
      </ScrollRegion>
    </nav>}>
    <div className="flex h-full min-h-0 flex-col">
      <ScrollRegion key={selectedKey} label={current?.title ?? label} className="@container p-[var(--fq-form-gap,1rem)]">
        <div data-slot="settings-content" className="grid min-w-0 grid-cols-1 gap-[var(--fq-form-gap,1.25rem)] text-body-regular text-text-primary">
          {!current ? t("Select a module") : current.unavailableReason ||
            <FooterTarget.Provider value={footerTarget}>{children}</FooterTarget.Provider>}
        </div>
      </ScrollRegion>
      {current && !current.unavailableReason && <div ref={setFooterTarget} data-slot="settings-footer"
        className="flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-2 border-t border-separator-border p-3 empty:hidden">{footer}</div>}
    </div>
  </MasterDetailLayout>;
}

export function SettingsSection({ title, description, action, children, grouped = false }: {
  title: string; description?: ReactNode; action?: ReactNode; children: ReactNode; grouped?: boolean;
}) {
  const id = useId();
  return <section aria-labelledby={id} className="grid min-w-0 grid-cols-1 gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 flex-1 basis-40 wrap-anywhere">
        <h3 id={id} className="text-headline-medium text-text-primary">{title}</h3>
        {description && <div className="mt-1 text-body-2-regular text-text-secondary">{description}</div>}
      </div>
      {action}
    </div>
    {grouped ? <SettingsGroup>{children}</SettingsGroup> : children}
  </section>;
}

export function SettingRow({ label, description, readOnly, readOnlyValue, children }: {
  label: string; description?: ReactNode; readOnly?: boolean; readOnlyValue?: ReactNode; children?: ReactNode;
}) {
  const t = useTranslate();
  return <div data-slot="setting-row" className="@container min-w-0 border-b border-separator-border last:border-b-0">
    <div className="flex min-w-0 flex-col gap-2 py-3 pe-3 @md:flex-row @md:items-center @md:justify-between @md:gap-4">
      <div className="min-w-0 wrap-anywhere @md:flex-1">
        <div className="flex flex-wrap items-center gap-2 text-body-medium text-text-primary">
          {label}{readOnly && <StatusTag icon={RiLockLine}>{t("Read only")}</StatusTag>}
        </div>
        {description && <div className="mt-1 text-body-2-regular text-text-secondary">{description}</div>}
      </div>
      <div className="min-w-0 wrap-anywhere text-body-regular text-text-primary @md:max-w-1/2">
        {readOnly ? readOnlyValue ?? "—" : children}
      </div>
    </div>
  </div>;
}

export function VersionInfo({ version, status, releaseNotes, checking, onCheck }: {
  version: string; status: ReactNode; releaseNotes?: ReactNode; checking?: boolean; onCheck?: () => void;
}) {
  const t = useTranslate();
  return <SettingsSection title={t("Version information")} action={onCheck &&
    <Button size="small" variant="secondary" pending={checking} leadingIcon={RiRefreshLine}
      onClick={onCheck}>{t("Check for updates")}</Button>}>
    <div className="flex flex-wrap items-center gap-2">
      <bdi dir="ltr" className="wrap-anywhere text-title-3-semibold text-text-primary">{version}</bdi>
      <span role="status" className="text-body-2-regular text-text-secondary">{checking ? t("Checking for updates…") : status}</span>
    </div>
    {releaseNotes && <div className="wrap-anywhere text-body-regular text-text-secondary">{releaseNotes}</div>}
  </SettingsSection>;
}
