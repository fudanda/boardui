"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useState, type ComponentType, type ReactNode } from "react";
import {
  RiCheckLine,
  RiDeleteBinLine,
  RiDownloadLine,
  RiMoreFill,
  RiStore2Line,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import type { InstalledPlugin } from "./settings-plugins-data";
import { PluginRowLayout } from "./plugin-row";
export { PluginTile, PluginsEmptyState } from "./plugin-row";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export type PluginAction = "update" | "marketplace" | "uninstall";

type PluginsMenuItem = { id: PluginAction; label: string; icon: IconComponent; destructive?: boolean };

function PluginsRowMenu({
  label,
  items,
  onAction,
}: {
  label: string;
  items: PluginsMenuItem[];
  onAction: (id: PluginAction) => void;
}) {
  const localize = useTemplateCopy();
  const [isOpen, setIsOpen] = useState(false);
  return localize((
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label={label}
        className={cx(
          "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md",
          "text-foreground-icon-secondary outline-none transition-colors duration-150 ease",
          "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
          isOpen && "bg-background-secondary-hover",
        )}
      >
        <RiMoreFill className="size-4 shrink-0" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={label} placement="bottom end" variant="compact" className="w-[210px]">
        <DropdownGroup>
          {items.map(({ id, label: itemLabel, icon: Icon, destructive }) => (
            <DropdownItem
              key={id}
              onSelect={() => {
                setIsOpen(false);
                onAction(id);
              }}
            >
              <Icon
                className={cx(
                  "size-[18px] shrink-0",
                  destructive ? "text-foreground-icon-error" : "text-foreground-icon-secondary",
                )}
                aria-hidden
              />
              <span
                className={cx(
                  "truncate text-body-medium whitespace-nowrap",
                  destructive ? "text-text-destructive" : "text-text-primary",
                )}
              >
                {itemLabel}
              </span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  ));
}

const UPDATE_ITEM: PluginsMenuItem = { id: "update", label: "Update", icon: RiDownloadLine };
const BASE_MENU: PluginsMenuItem[] = [
  { id: "marketplace", label: "Show in marketplace", icon: RiStore2Line },
  { id: "uninstall", label: "Uninstall", icon: RiDeleteBinLine, destructive: true },
];

/**
 * One installed plugin. The quieter line under the name says what it does.
 * While a newer version waits, the row carries an Update button on the end
 * (on a narrow row, a text action under the description). Updating shows a
 * short busy state, then a confirmation line.
 */
export function PluginRow({
  plugin,
  updating,
  onToggle,
  onAction,
}: {
  plugin: InstalledPlugin;
  updating: boolean;
  onToggle: (enabled: boolean) => void;
  onAction: (action: PluginAction) => void;
}) {
  const localize = useTemplateCopy();
  const canUpdate = plugin.update != null && !updating;
  const items = canUpdate ? [UPDATE_ITEM, ...BASE_MENU] : BASE_MENU;

  let status: ReactNode;
  if (updating && plugin.update) {
    status = (
      <span className="flex min-w-0 items-center gap-1.5">
        <SpinnerGlyph size="xs" className="shrink-0" />
        <span className="min-w-0 text-text-secondary">{`Updating to ${plugin.update.version}…`}</span>
      </span>
    );
  } else if (plugin.updatedTo) {
    status = (
      <span className="flex min-w-0 items-center gap-1">
        <RiCheckLine className="size-4 shrink-0 text-state-success-text" aria-hidden />
        <span className="min-w-0 text-text-secondary">{`Updated to ${plugin.updatedTo} just now.`}</span>
      </span>
    );
  } else {
    status = <span className="line-clamp-2 text-text-secondary @md:line-clamp-1">{plugin.description}</span>;
  }

  return localize((
    <PluginRowLayout plugin={plugin} enabled={plugin.enabled} name={plugin.name}
      metadata={`Version ${plugin.version} by ${plugin.publisher}`} status={status}
      compact={canUpdate && (
          <button
            type="button"
            aria-label={`Update the ${localize(plugin.name)} plugin`}
            onClick={() => onAction("update")}
            className={cx(
              "w-fit cursor-pointer rounded-sm text-body-2-medium whitespace-nowrap text-text-secondary @md:hidden",
              "outline-none transition-colors duration-150 ease",
              "hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            Update
          </button>
      )}>
      {plugin.update && (
        <Button
          variant="secondary"
          size="xs"
          disabled={updating}
          aria-busy={updating || undefined}
          aria-label={updating ? `Updating the ${localize(plugin.name)} plugin` : `Update the ${localize(plugin.name)} plugin`}
          onClick={() => onAction("update")}
          className="hidden @md:inline-flex"
        >
          {updating ? "Updating..." : "Update"}
        </Button>
      )}
      <Switch aria-label={plugin.name} isSelected={plugin.enabled} onChange={onToggle} />
      <PluginsRowMenu label={`Actions for ${localize(plugin.name)}`} items={items} onAction={onAction} />
    </PluginRowLayout>
  ));
}
