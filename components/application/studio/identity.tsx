"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Choice } from "@/components/application/choice";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { colors, secondary } from "@/components/application/insights/panels";
import styles from "./studio.module.css";

const shapes = ["Orbit", "Tile", "Gem", "Cloud", "Star", "Capsule", "Arch", "Shield", "Hexagon"];
const tones = ["Lagoon", "Lime", "Iris", "Rose", "Sky"];
const expressions = ["Smile", "Curious", "Calm"];
export const identity = z.object({
  name: z.string().trim().min(1).max(32), role: z.string().max(60), shape: z.enum(shapes), tone: z.enum(tones),
  face: z.enum(expressions), voice: z.enum(["Bright", "Soft", "Silent"]), language: z.enum(["English", "中文", "日本語"]),
  notices: z.enum(["All replies", "Mentions", "Off"]),
});
export type Identity = z.infer<typeof identity>;
const initial: Identity = { name: "Milo", role: "Product strategist", shape: "Arch", tone: "Iris", face: "Smile",
  voice: "Soft", language: "English", notices: "Mentions" };
const key = "fanoquench-ui:agent:v1";

export function Face({ agent }: { agent: Identity }) {
  const t = useTranslate();
  const bodies = [
    "M50 8a42 42 0 1 0 .01 0", "M23 10H77Q90 10 90 23V77Q90 90 77 90H23Q10 90 10 77V23Q10 10 23 10",
    "M50 2L98 50L50 98L2 50Z", "M20 80C0 75 0 40 20 35Q29 0 58 17Q86 8 85 37C104 45 100 80 75 80Z",
    "M50 2L66 25L95 33L78 59L80 90L50 80L20 90L22 59L5 33L34 25Z",
    "M35 19H65A31 31 0 0 1 65 81H35A31 31 0 0 1 35 19",
    "M12 88V47A38 38 0 0 1 88 47V88Z", "M10 10H90V49Q90 78 50 96Q10 78 10 49Z",
    "M50 4L90 26V74L50 96L10 74V26Z",
  ];
  return <svg role="img" aria-label={(agent.name === initial.name ? t(agent.name) : agent.name) + " · " + t(agent.shape)} viewBox="0 0 100 100" className={styles.face}>
    <path d={bodies[shapes.indexOf(agent.shape)]} fill={colors[tones.indexOf(agent.tone)]} />
    <rect x="23" y="33" width="54" height="36" rx="17" fill="var(--color-background-primary-default)" />
    <g className={styles.eyes} fill="var(--color-text-primary)"><circle cx="39" cy="47" r="4" /><circle cx="61" cy="47" r={agent.face === "Curious" ? 6 : 4} /></g>
    <path d={agent.face === "Smile" ? "M43 56Q50 64 57 56" : "M45 58H55"} stroke="var(--color-text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>;
}

export function useIdentity() {
  const [agent, setAgent] = useState(initial);
  const [error, warn] = useState("");
  useEffect(() => {
    function read() {
      try {
        const raw = localStorage.getItem(key);
        setAgent(raw ? identity.parse(JSON.parse(raw)) : initial);
      } catch { warn("Saved agent unavailable. Using a local preview."); }
    }
    read();
    const sync = (event: StorageEvent) => { if (event.key === key) read(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function save(data: Identity) {
    const profile = identity.parse(data);
    setAgent(profile);
    try { localStorage.setItem(key, JSON.stringify(profile)); warn(""); }
    catch { warn("Storage unavailable. Changes last until you leave this page."); }
  }
  return { agent, save, error };
}

export function Creator({ agent, save, close }: { agent: Identity; save: (data: Identity) => void; close: () => void }) {
  const t = useTranslate();
  const [draft, edit] = useState(agent);
  const name = draft.name === initial.name ? t(draft.name) : draft.name;
  const field = (key: keyof Identity, label: string, options: string[]) =>
    <Choice label={t(label)} showLabel value={draft[key]} options={options} change={v => edit({ ...draft, [key]: v })} />;
  return <Drawer placement="end" size="lg" isOpen onOpenChange={v => !v && close()}>
    <DrawerHeader title={t("Agent creator")} description={t("Edit your assistant. Use Save to apply your changes.")} />
    <DrawerBody>
      <div className="grid gap-3">
        <div className={styles.cover}><Face agent={draft} /><p className="text-title-2-medium wrap-anywhere">{name}</p></div>
        <Input label={t("Agent name")} value={name} maxLength={32} onChange={name => edit({ ...draft, name })} />
        <Input label={t("Specialty")} value={draft.role === initial.role ? t(draft.role) : draft.role} maxLength={60} onChange={role => edit({ ...draft, role })} />
        <div className={styles.tools}>{field("shape","Shape",shapes)}{field("face","Expression",expressions)}{field("tone","Color",tones)}</div>
        <div className={styles.tools}>{field("voice","Voice",["Bright","Soft","Silent"])}{field("language","Language",["English","中文","日本語"])}
          {field("notices","Notifications",["All replies","Mentions","Off"])}</div>
        <p className={secondary}>{t("Voice and notification settings are preview preferences.")}</p>
      </div>
    </DrawerBody>
    <DrawerFooter><Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
      <Button disabled={!draft.name.trim()} onClick={() => { save(draft); close(); }}>{t("Save agent")}</Button></DrawerFooter>
  </Drawer>;
}
