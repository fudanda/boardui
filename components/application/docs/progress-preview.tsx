"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { ProgressBar, ProgressCircle } from "@/components/base/progress/progress";

/** The gallery tile: a determinate bar, an indeterminate sweep, and rings. */
export function ProgressPreviewCard() {
  const t = useTranslate();
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="flex w-full max-w-[240px] flex-col gap-5">
        <ProgressBar label={t("Uploading")} value={64} />
        <ProgressBar aria-label={t("Preparing export")} isIndeterminate />
        <div className="flex items-center gap-4">
          <ProgressCircle aria-label={t("Upload")} value={25} />
          <ProgressCircle aria-label={t("Upload")} value={70} />
          <ProgressCircle aria-label={t("Syncing")} isIndeterminate />
        </div>
      </div>
    </div>
  );
}
