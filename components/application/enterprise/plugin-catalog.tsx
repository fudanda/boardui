"use client";

import { useState, type ReactNode } from "react";
import { RiPuzzleLine, RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { Switch } from "@/components/base/switch/switch";
import { PluginRowLayout, PluginsEmptyState, type PluginIdentity } from "@/components/application/settings/plugin-row";
import { SettingsCard, SettingsSectionLabel } from "@/components/application/settings/settings-rows";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export interface PluginCatalogItem extends Partial<PluginIdentity> {
  id: string;
  name: string;
  description?: string;
  version?: string;
  publisher?: string;
  /** Show a secondary identifier for similarly named extensions. */
  identifier?: string;
  /** Match technical keywords without using them as the user-facing description. */
  keywords?: readonly string[];
  badge?: ReactNode;
  enabled?: boolean;
}

export interface PluginCatalogProps<T extends PluginCatalogItem> {
  label: string;
  items: readonly T[];
  actions?: (item: T) => ReactNode;
  /** Controlled. The host owns confirmation, authorization and the result of each change. */
  onToggle?: (item: T, enabled: boolean) => void;
  canToggle?: (item: T) => boolean;
  toolbar?: ReactNode;
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

/** Search the supplied list only. The host supplies permitted rows and operations. */
export function PluginCatalog<T extends PluginCatalogItem>({
  label, items, actions, onToggle, canToggle, toolbar, loading, error, onRefresh, emptyTitle, emptyDescription,
}: PluginCatalogProps<T>) {
  const t = useTranslate();
  const [query, search] = useState("");
  const term = query.trim().toLowerCase();
  const results = term ? items.filter(item =>
    [item.id, item.name, item.description, item.version, item.publisher, item.identifier, ...(item.keywords ?? [])].some(value => value?.toLowerCase().includes(term))
  ) : items;
  return (
    <section data-slot="plugin-catalog" aria-label={label} aria-busy={!!loading}
      className="@container flex w-full min-w-0 flex-col gap-2">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <SettingsSectionLabel className="w-auto min-w-0 wrap-anywhere">{label} · {results.length}</SettingsSectionLabel>
        <div className="flex min-w-0 flex-1 basis-64 flex-wrap items-center justify-end gap-2">
          <div className="min-w-0 flex-1 basis-40 @lg:max-w-80">
            <SearchField size="small" value={query} onChange={search} maxLength={128}
              aria-label={t("Search plugins")} placeholder={t("Search plugins")} clearLabel={t("Clear search")} />
          </div>
          {onRefresh && <Button size="small" variant="secondary" iconOnly leadingIcon={RiRefreshLine}
            aria-label={t("Refresh")} onClick={onRefresh} disabled={loading} />}
          {toolbar}
        </div>
      </div>
      {error ? <ErrorState message={error} onRetry={onRefresh} /> : loading ? <LoadingState /> : !results.length ? (
        <PluginsEmptyState title={term ? t("No matching results") : emptyTitle ?? t("No plugins available")}
          description={term ? t("Try a shorter word, or search by publisher.") : emptyDescription ?? t("Available plugins will appear here.")}>
          {term && <Button variant="secondary" size="small" onClick={() => search("")}>{t("Clear search")}</Button>}
        </PluginsEmptyState>
      ) : (
        <SettingsCard>
          {results.map(item => {
            const controls = actions?.(item);
            const toggle = onToggle && typeof item.enabled === "boolean";
            return <PluginRowLayout key={item.id} wrap
              plugin={{ icon: item.icon ?? RiPuzzleLine, tone: item.tone ?? "blue" }}
              enabled={item.enabled !== false} name={<bdi translate="no">{item.name}</bdi>}
              metadata={(item.version || item.publisher || item.identifier) && <bdi translate="no">
                {item.version && <>{t("Version")} {item.version}</>}{item.version && item.publisher && " · "}{item.publisher}
                {item.identifier && <>{(item.version || item.publisher) && " · "}<bdi dir="auto">{item.identifier}</bdi></>}
              </bdi>}
              status={item.description && <bdi translate="no" className="wrap-anywhere text-text-secondary">{item.description}</bdi>}
              badge={item.badge}>
              {(toggle || controls) && <div className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2">
                {toggle && <Switch aria-label={item.name} isSelected={item.enabled}
                  isDisabled={canToggle ? !canToggle(item) : false} onChange={value => onToggle(item, value)} />}
                {controls}
              </div>}
            </PluginRowLayout>;
          })}
        </SettingsCard>
      )}
    </section>
  );
}
