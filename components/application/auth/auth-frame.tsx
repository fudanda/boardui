"use client";

import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface AuthFrameProps {
  children: ReactNode;
  className?: string;
  media?: ReactNode;
  footnote?: ReactNode;
}

/** Shared by AuthCard and applications with a server-driven sequence of forms. */
export function AuthFrame({ children, className, media, footnote }: AuthFrameProps) {
  const card = media ? (
    <div data-slot="auth-card"
      className={cx(
        "grid w-full max-w-[880px] overflow-hidden rounded-[var(--fanoquench-ui-app-panel,var(--radius-3xl))] border border-border-button-default bg-background-primary-default shadow-xs md:grid-cols-2 dark:bg-background-secondary-default",
        className,
      )}
    >
      <div className="flex flex-col p-6 sm:p-8">{children}</div>
      {/* Hidden rather than stacked below `md`: a tall image above the fields
          pushes the form off a phone screen for no gain. */}
      <div className="relative hidden bg-background-secondary-default md:block">{media}</div>
    </div>
  ) : (
    <div data-slot="auth-card"
      className={cx(
        "flex w-full max-w-[400px] flex-col rounded-[var(--fanoquench-ui-app-panel,var(--radius-3xl))] border border-border-button-default bg-background-primary-default p-6 shadow-xs sm:p-8 dark:bg-background-secondary-default",
        className,
      )}
    >
      {children}
    </div>
  );

  if (!footnote) return card;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {card}
      <p className="max-w-[520px] text-center text-caption-1-regular text-text-tertiary">
        {footnote}
      </p>
    </div>
  );
}

export function AuthHeading({ title, description, centered, headingLevel = 1 }: {
  title: ReactNode;
  description?: ReactNode;
  centered?: boolean;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  const Title = `h${headingLevel}` as const;
  return <div className={cx("flex flex-col gap-1.5", centered && "text-center")}>
    <Title className="text-title-2-medium text-text-primary">{title}</Title>
    {description && <p className="text-body-regular text-text-secondary">{description}</p>}
  </div>;
}
