"use client";

import { useState } from "react";
import { RiCheckboxCircleLine, RiCheckboxBlankCircleLine, RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { Input, type InputProps } from "./input";

export type PasswordInputProps = Omit<InputProps, "type" | "trailingIcon"> & {
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  allowReveal?: boolean;
};

export function PasswordInput({ visible, onVisibleChange, allowReveal = true, trailingAddon,
  autoComplete = "current-password", ...props }: PasswordInputProps) {
  const t = useTranslate();
  const [revealed, setRevealed] = useState(false);
  const show = allowReveal && (visible ?? revealed);
  const label = t(show ? "Hide password" : "Show password");
  return <Input {...props} autoComplete={autoComplete} type={show ? "text" : "password"}
    trailingAddon={<>
      {trailingAddon}
      {allowReveal && <Button variant="ghost" iconOnly size="xs" type="button" disabled={props.isDisabled}
        aria-label={label} title={label} leadingIcon={show ? RiEyeOffLine : RiEyeLine}
        className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover"
        onClick={() => {
          if (visible === undefined) setRevealed(!show);
          onVisibleChange?.(!show);
        }} />}
    </>} />;
}

export type PasswordRule = { id: string; label: string; test: (value: string) => boolean };

export function PasswordStrength({ value, rules }: { value: string; rules: readonly PasswordRule[] }) {
  const t = useTranslate();
  const results = rules.map(rule => ({ ...rule, passed: rule.test(value) }));
  const count = results.filter(rule => rule.passed).length;
  if (!rules.length) return null;
  return <div data-slot="password-strength" className="grid min-w-0 grid-cols-1 gap-2">
    <div aria-live="polite" className="flex flex-wrap justify-between gap-1 text-caption-1-medium text-text-secondary">
      {t("Password requirements")}<bdi dir="ltr">{count} / {rules.length}</bdi>
    </div>
    <ProgressBar size="sm" aria-label={t("Password strength")} value={count} maxValue={rules.length} />
    <ul className="grid gap-1">
      {results.map(({ id, label, passed }) => {
        const Icon = passed ? RiCheckboxCircleLine : RiCheckboxBlankCircleLine;
        return <li key={id} data-passed={passed} className={cx("flex items-center gap-2 text-caption-1-medium wrap-anywhere",
          passed ? "text-text-primary" : "text-text-secondary")}>
          <Icon aria-hidden className={cx("size-4 shrink-0", passed && "text-(--fanoquench-ui-emphasis)")} />
          <span className="sr-only">{t(passed ? "Met" : "Not met")}</span>{label}
        </li>;
      })}
    </ul>
  </div>;
}
