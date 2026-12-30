"use client";

import type { ComponentProps } from "react";
import { StatusTag } from "./details";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type DictValue = string | number | boolean;
export type DictEntry = Pick<ComponentProps<typeof StatusTag>, "color" | "icon"> & {
  value: DictValue; label: string;
};

export function DictTag({ value, entries, empty = "—" }: {
  value: DictValue | null | undefined; entries: readonly DictEntry[]; empty?: string;
}) {
  const t = useTranslate();
  const match = entries.find(entry => entry.value === value);
  return <StatusTag color={match?.color} icon={match?.icon}>
    <bdi className="max-w-48 truncate">{match?.label ?? (value == null ? empty : t("Unknown") + " · " + String(value))}</bdi>
  </StatusTag>;
}
