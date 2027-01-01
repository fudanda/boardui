"use client";

import { RiArrowLeftLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { PageContainer, type PageContainerProps } from "./page-container";

export interface ExtensionLayoutProps extends PageContainerProps {
  /** Fill the viewport for a route rendered outside the application shell. */
  standalone?: boolean;
  onBack?: () => void;
  backLabel?: string;
}

export function ExtensionLayout({ standalone = false, onBack, backLabel, toolbar, ...page }: ExtensionLayoutProps) {
  const t = useTranslate();
  const content = <PageContainer {...page} toolbar={onBack ? <>
    <Button variant="secondary" size="small" leadingIcon={RiArrowLeftLine} className="rtl:[&_svg]:-scale-x-100"
      onClick={onBack}>{backLabel ?? t("Back to list")}</Button>
    {toolbar}
  </> : toolbar} />;
  return standalone
    ? <div data-slot="extension-standalone" className="h-dvh min-h-0 w-full min-w-0 bg-background-full p-2 text-text-primary sm:p-4">{content}</div>
    : content;
}
