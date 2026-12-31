"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { RiAddLine, RiAsterisk, RiDropLine, RiMenLine, RiStethoscopeLine } from "@remixicon/react";
import type { ComponentType } from "react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

/**
 * Figma source: Board UI → medical profile dashboard → Frame 125 (node
 * 3950:5657). Patient photo, name, and a stack of label/value rows.
 *
 * Vertical rhythm from Figma's absolute positions: avatar top 24, name top
 * 105 (avatar bottom 90 → 15px gap), details top 146 (name bottom 131 →
 * 15px gap again) — hence the odd-looking `gap-[15px]`, replicated rather
 * than rounded to a spacing step.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

type Detail = { icon: IconComponent; label: string; value: string };

const DETAILS: Detail[] = [
  { icon: RiAsterisk, label: "Date of Birth", value: "28 July, 1997" },
  { icon: RiMenLine, label: "Gender", value: "Male" },
  { icon: RiDropLine, label: "Blood Type", value: "A rh+" },
  { icon: RiStethoscopeLine, label: "GP Doctor", value: "Mattheus Clarkson" },
];

export function PatientInfoCard({ className, patient }: {
  className?: string;
  patient?: { name: string; born: string; gender: string; blood: string; doctor: string };
} = {}) {
  const values = patient && [patient.born, patient.gender, patient.blood, patient.doctor];
  const localize = useTemplateCopy();
  return localize((
    <section data-slot="patient-info-card"
      className={cx(
        "flex min-h-[330px] w-full min-w-0 flex-col items-center gap-[15px] rounded-[var(--fanoquench-ui-app-panel,20px)] bg-background-secondary-default px-2.5 pt-6 pb-2.5",
        className,
      )}
    >
      <div className="relative">
        <Avatar size="lg" initials={patient?.name[0] ?? "M"} className="size-[66px] text-[24.75px]" />
        {!patient && <Button
          variant="secondary"
          size="xs"
          iconOnly
          leadingIcon={RiAddLine}
          aria-label="Add profile photo"
          className="absolute -top-0.5 -end-0.5 rounded-full"
        />}
      </div>
      <p className="text-title-2-medium whitespace-nowrap text-text-primary">{patient?.name ?? "Mertcan Esmergül"}</p>
      <div className="flex w-full flex-1 flex-col gap-2.5">
        {DETAILS.map((detail, index) => (
          <div
            key={detail.label}
            className="flex w-full flex-wrap items-center justify-between gap-x-2 rounded-(--fanoquench-ui-menu-item-radius) bg-background-inner-default px-2.5 py-2"
          >
            <div className="flex items-center gap-1.5">
              <detail.icon className="size-4 shrink-0 text-text-secondary" aria-hidden />
              <span className="text-body-regular whitespace-nowrap text-text-secondary">
                {detail.label}
              </span>
            </div>
            <span className="text-body-medium text-text-primary">{values?.[index] ?? detail.value}</span>
          </div>
        ))}
      </div>
    </section>
  ));
}
