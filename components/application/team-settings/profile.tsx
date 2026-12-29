"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useRef, useState } from "react";
import { FileTrigger, Pressable } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Action, Row } from "./shared";

export const languages = ["English", "简体中文", "German", "French", "Spanish", "Dutch", "Portuguese", "Turkish", "Japanese", "Arabic"];
export const zones = ["America/Los_Angeles", "America/New_York", "Europe/London", "Europe/Amsterdam", "Europe/Berlin", "Europe/Istanbul", "Asia/Dubai", "Asia/Shanghai", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

const formats = ["image/png", "image/jpeg", "image/webp"];

export function Picture({ name, src, change, logo = false }: {
  name: string; src: string; change: (src: string) => void; logo?: boolean;
}) {
  const t = useTranslate();
  const limit = logo ? 2 : 5;
  const [status, setStatus] = useState("");
  const version = useRef(0);
  useEffect(() => () => { version.current++; }, []);
  async function read(file?: File) {
    if (!file) return;
    const id = ++version.current;
    if (!formats.includes(file.type) || file.size > limit * 1024 * 1024) return setStatus("Check the file type and size.");
    setStatus("Checking image…");
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      if (version.current !== id) return;
      if (image.width !== image.height || (logo && image.width < 256)) return setStatus("Check the image dimensions.");
      const reader = new FileReader();
      reader.onload = () => {
        if (id !== version.current) return;
        change(String(reader.result));
        setStatus("Preview updated.");
      };
      reader.onerror = () => { if (id === version.current) setStatus("Unable to read the image."); };
      reader.readAsDataURL(file);
    } catch {
      if (id === version.current) setStatus("Unable to open this image.");
    } finally {
      URL.revokeObjectURL(image.src);
    }
  }
  return (
    <Row label={logo ? t("Logo") : t("Profile photo")} description={"Square " + (logo ? "256 px or larger · " : "") + "PNG, JPG or WebP · " + limit + " MB max"}>
      <Avatar src={src || undefined} initials={name[0]} size="lg" color="blue" aria-hidden />
      <FileTrigger acceptedFileTypes={formats} onSelect={files => void read(files?.[0])}>
        <Pressable><Button variant="secondary" size="small">{src ? t("Replace") : t("Upload")}</Button></Pressable>
      </FileTrigger>
      {src && <Button size="small" variant="ghost" onClick={() => { version.current++; change(""); setStatus("Removed."); }}>{t("Remove")}</Button>}
      <span role="status" className="text-caption-1-medium text-text-secondary">{status}</span>
    </Row>
  );
}

export function DeleteRequest({ name, target, requested, change }: {
  name: string; target: string; requested: boolean; change: (value: boolean) => void;
}) {
  const t = useTranslate();
  const [text, setText] = useState("");
  return (
    <Row label={requested ? t("Deletion scheduled") : "Delete " + target} description={t("Simulation only. No data will be removed.")}>
      {requested ? <Button size="small" variant="secondary" onClick={() => change(false)}>{t("Undo request")}</Button> :
        <Action label={"Delete " + target} title={"Delete " + target + "?"} danger
          description={"Type “" + name + "” to schedule a demo deletion."} valid={text === name}
          onOpen={() => setText("")} confirm={t("Schedule deletion")} onConfirm={() => change(true)}>
          <Input label={t("Confirm name")} value={text} onChange={setText} />
        </Action>}
    </Row>
  );
}
