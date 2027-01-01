"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import type { ComponentType, ReactNode } from "react";
import { cx } from "@/utils/cx";

/**
 * Shared row chrome for the settings modal pages (Figma "Settings/Profile"
 * node 4081:13943 and "Settings/General" node 4079:13037).
 *
 * Every settings group is the same recipe:
 *   card   bg background/secondary, radius/2xl (16px), pl 12 — the left
 *          padding lives on the card so each row's bottom border stops
 *          12px short of the left edge, exactly like Figma.
 *   row    py 10 pr 10, min-height 52, 1px border/button/default under
 *          every row except the last, label left / control right.
 *   label  Body 1/Regular text/primary, optional Body 2/Regular
 *          text/secondary description underneath.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

/** Grouped card — rows divide themselves with borders that respect pl-12. */
export function SettingsCard({ className, children, responsive }: { className?: string; children: ReactNode; responsive?: boolean }) {
  const localize = useTemplateCopy();
  return localize((
    <div data-slot="settings-card"
      className={cx(
        "flex w-full flex-col rounded-[var(--fanoquench-ui-app-card,var(--radius-2xl))] bg-background-secondary-default ps-3",
        responsive && "@container/profile min-w-0",
        className,
      )}
    >
      {children}
    </div>
  ));
}

/** Muted 13px section heading above a card ("Pull Requests", "Notifications"). */
export function SettingsSectionLabel({ className, children }: { className?: string; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <p className={cx("w-full px-3 text-body-2-medium text-text-secondary", className)}>{children}</p>
  ));
}

/** One label + control row. Rows separate themselves; the last has no border. */
export function SettingsRow({
  label,
  description,
  field,
  children,
}: {
  label: string;
  description?: string;
  /** Align data-entry controls to a shared label column and stack them in narrow cards. */
  field?: boolean;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div
      className={cx(
        "min-h-[var(--fq-row-height,52px)] w-full items-center gap-4 py-2 pe-2.5",
        field ? "grid grid-cols-[minmax(0,7.5rem)_minmax(0,32rem)] @max-sm/profile:grid-cols-1" : "flex justify-between",
        "border-b border-separator-border last:border-b-0",
        "@max-sm/profile:flex-col @max-sm/profile:items-start @max-sm/profile:gap-1",
      )}
    >
      <div className="flex min-w-0 flex-col wrap-anywhere">
        <p className="text-body-regular text-text-primary">{label}</p>
        {description && (
          <p className="text-body-2-regular text-text-secondary">{description}</p>
        )}
      </div>
      {field ? <div data-slot="profile-field" className="min-w-0 w-full wrap-anywhere">{children}</div> : children}
    </div>
  ));
}

/**
 * The grey read-only value field (Figma "Input" instances — bg
 * background/tertiary, h 32, radius/2lg, 202px wide). Not an editable input
 * in the design: it presents the stored value.
 */
export function SettingsValueField({
  icon: Icon,
  children,
  muted = false,
  className,
}: {
  icon?: IconComponent;
  children: ReactNode;
  /** Secondary text color (e.g. the truncated Device ID). */
  muted?: boolean;
  className?: string;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div
      className={cx(
        "flex h-8 w-[202px] max-w-full shrink-0 items-center [[data-slot=profile-field]_&]:w-full gap-0.5 rounded-(--fanoquench-ui-menu-item-radius) bg-background-tertiary-default px-1.5",
        className,
      )}
    >
      {Icon && <Icon className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />}
      <span
        className={cx(
          "truncate ps-1 text-body-regular",
          muted ? "text-text-secondary" : "text-text-primary",
        )}
      >
        {children}
      </span>
    </div>
  ));
}
