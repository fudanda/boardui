"use client";

import { useState } from "react";
import { RiArrowDownSLine, RiMoreLine } from "@remixicon/react";
import { buttonStyles } from "@/components/base/buttons/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/buttons/button-group";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export type Action = {
  id: string;
  label: string;
  run: () => void;
  danger?: boolean;
  disabledReason?: string;
};

export function ActionMenu({ actions, label, split = false }: { actions: readonly Action[]; label?: string; split?: boolean }) {
  const [open, setOpen] = useState(false);
  const t = useTranslate();
  const title = label ?? t("More actions");
  const Icon = split ? RiArrowDownSLine : RiMoreLine;
  if (!actions.length) return null;
  return <Dropdown isOpen={open} onOpenChange={setOpen}>
    <DropdownTrigger aria-label={title} className={cx(buttonStyles.base, buttonStyles.size.small,
      buttonStyles.iconOnlySize.small, buttonStyles.variant.ghost, split && "rounded-none")}>
      <Icon aria-hidden className="size-4" />
    </DropdownTrigger>
    <DropdownPopover variant="compact" aria-label={title} className="w-auto min-w-40 max-w-xs" placement="bottom end">
      {actions.map(action => <DropdownItem key={action.id} disabled={!!action.disabledReason}
        className={cx("text-body-regular", action.danger && "text-text-error-primary", action.disabledReason && "cursor-not-allowed text-text-tertiary")}
        onSelect={() => {
          setOpen(false);
          action.run();
        }}>
        <span className="flex flex-col items-start">
          {action.label}
          {action.disabledReason && <span className="text-caption-1-medium">{action.disabledReason}</span>}
        </span>
      </DropdownItem>)}
    </DropdownPopover>
  </Dropdown>;
}

export function SplitButton({ primary, actions }: { primary: Action; actions: readonly Action[] }) {
  return <ButtonGroup aria-label={primary.label} size="small">
    <ButtonGroupItem size="small" disabled={!!primary.disabledReason} title={primary.disabledReason}
      className={cx(primary.danger && "text-text-error-primary")} onClick={primary.run}>{primary.label}</ButtonGroupItem>
    <ActionMenu split actions={actions} />
  </ButtonGroup>;
}
