"use client";

import { Children, Fragment, isValidElement, useState } from "react";
import { RiMoreLine } from "@remixicon/react";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { NavigationLink as Link, type NavigationLinkProps } from "@/components/foundations/navigation/navigation-host";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import type { ComponentType, ReactNode, Ref } from "react";
import { ChevronRightSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

/**
 * Figma source: Board UI → dashboard 1 breadcrumb (node 3731:3011).
 *
 * Trail of ancestor pages separated by chevrons.
 *   item      Caption 1/Medium, text/tertiary, gap 6 (icon/avatar ↔ label)
 *   hover     interactive items darken to text/secondary with a soft
 *             background/primary/hover pill
 *   current   aria-current="page", neutral/700, not interactive
 *   separator ChevronRightSmall, text/tertiary, gap 10 between items
 *
 * Compose <BreadcrumbItem>s inside <Breadcrumb>; separators are inserted
 * automatically. An item becomes a link when given `href`, a button when given
 * `onClick`, or a plain label when neither is supplied (use `current` for the active page).
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type BreadcrumbEntry = { key: string; label: string; href?: string; icon?: IconComponent; onClick?: () => void };

export interface BreadcrumbProps {
  children?: ReactNode;
  path?: readonly BreadcrumbEntry[];
  maxItems?: number;
  renderLink?: (props: NavigationLinkProps) => ReactNode;
  "aria-label"?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
}

export function Breadcrumb({
  children,
  path, maxItems = 4, renderLink,
  "aria-label": ariaLabel,
  className,
  ref,
}: BreadcrumbProps) {
  const t = useTranslate();
  const [open, show] = useState(false);
  const limit = Math.max(3, Math.floor(maxItems));
  const items = path ? path.map(({ key, label, ...item }, i) =>
    <BreadcrumbItem key={key} {...item} renderLink={renderLink} current={i === path.length - 1}>{label}</BreadcrumbItem>
  ) : Children.toArray(children).filter(isValidElement);
  if (path && path.length > limit) {
    const count = path.length - limit + 1;
    const hidden = items.slice(1, 1 + count);
    items.splice(1, count, <li key="__breadcrumb_overflow" className="flex items-center">
      <Dropdown isOpen={open} onOpenChange={show}>
        <DropdownTrigger aria-label={t("Show path")} className="p-1"><RiMoreLine aria-hidden className="size-4" /></DropdownTrigger>
        <DropdownPopover aria-label={t("Show path")} placement="bottom start">
          <ol className="grid min-w-0 gap-2 px-2" onClick={() => show(false)}>{hidden}</ol>
        </DropdownPopover>
      </Dropdown>
    </li>);
  }

  return (
    <nav data-slot="breadcrumb"
      ref={ref}
      aria-label={ariaLabel ?? t("Breadcrumb")}
      className={cx(
        "flex w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <ol className="flex items-center gap-2.5 px-1">
        {items.map((item, index) => (
          <Fragment key={item.key ?? index}>
            {index > 0 && (
              <li aria-hidden><ChevronRightSmall className="size-3 shrink-0 text-text-tertiary" aria-hidden /></li>
            )}
            {item}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps {
  renderLink?: (props: NavigationLinkProps) => ReactNode;
  children?: ReactNode;
  /** Optional leading icon (16px), inherits the item color. */
  icon?: IconComponent;
  href?: string;
  onClick?: () => void;
  /** Marks the active page: not interactive, darker text. */
  current?: boolean;
  className?: string;
}

export function BreadcrumbItem({
  children,
  renderLink,
  icon: Icon,
  href,
  onClick,
  current = false,
  className,
}: BreadcrumbItemProps) {
  const content = (
    <>
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </>
  );

  if (current || (!href && !onClick)) {
    return (
      <li
        aria-current={current ? "page" : undefined}
        className={cx(
          "flex items-center gap-1.5 text-caption-1-medium whitespace-nowrap text-text-secondary",
          !current && "text-text-tertiary",
          className,
        )}
      >
        {content}
      </li>
    );
  }

  const interactiveClass = cx(
    "-mx-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-caption-1-medium whitespace-nowrap text-text-tertiary",
    "transition-colors duration-150 ease outline-none",
    "hover:bg-background-primary-hover hover:text-text-secondary",
    "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
    className,
  );

  return (
    <li className="flex items-center">
      {href && renderLink ? renderLink({ href, className: interactiveClass, children: content }) : href ? (
        <Link href={href} className={interactiveClass}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={cx("cursor-pointer", interactiveClass)}>
          {content}
        </button>
      )}
    </li>
  );
}
