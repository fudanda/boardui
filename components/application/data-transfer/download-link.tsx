"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import type { DownloadFile } from "./model";

export function DownloadLink({ file, label, template }: {
  file: DownloadFile; label: string; template?: boolean;
}) {
  const [link, setLink] = useState<{ blob: Blob; url: string }>();
  const anchor = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    if (!template && link) anchor.current?.focus();
  }, [link, template]);
  useEffect(() => {
    const url = URL.createObjectURL(file.blob);
    setLink({ blob: file.blob, url });
    return () => URL.revokeObjectURL(url);
  }, [file.blob]);
  if (link?.blob !== file.blob) return null;
  return <ButtonLink ref={anchor} href={link.url} download={file.name} size={template ? "small" : "medium"}
    leadingIcon={RiDownloadLine} variant={template ? "secondary" : "primary"}>{label}</ButtonLink>;
}
