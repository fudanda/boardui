"use client";

import { useCallback, useLayoutEffect, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { applyAppearance, captureAppearance } from "@/components/foundations/appearance/apply";
import { pilotKey, readAppearance, type Appearance } from "@/components/foundations/appearance/preferences";
import { ACCENT_SHADES, TAILWIND_RAMPS, rampFor, type AccentHue } from "@/components/application/theme/accent";

type Preferences = Appearance<AccentHue>;
const hues = Object.keys(TAILWIND_RAMPS) as AccentHue[];
const defaults: Preferences = { mode: "light", preset: "boardui", accent: { kind: "default" } };
const system = "(prefers-color-scheme: dark)";

function paint(value: Preferences) {
  const ramp = value.accent.kind === "default" ? null : rampFor(value.accent);
  applyAppearance(document.documentElement, value, matchMedia(system).matches, ACCENT_SHADES, ramp);
  return ramp;
}

export function PilotAppearance({ rtl, setRtl }: { rtl: boolean; setRtl: (rtl: boolean) => void }) {
  const [value, setValue] = useState(defaults);

  useLayoutEffect(() => {
    const restore = window.restorePilotAppearance ?? captureAppearance(document.documentElement, ACCENT_SHADES);
    delete window.restorePilotAppearance;
    const initial = readAppearance(k => localStorage.getItem(k), pilotKey, hues).value;
    paint(initial);
    setValue(initial);
    return restore;
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dir = rtl ? "rtl" : "ltr";
    root.lang = rtl ? "ar" : "zh-CN";
  }, [rtl]);

  const change = useCallback((patch: Partial<Preferences>) => {
    const next = { ...value, ...patch };
    const ramp = paint(next);
    setValue(next);
    try { localStorage.setItem(pilotKey, JSON.stringify({ ...next, ramp })); }
    catch { /* Storage is optional. The live selection remains usable. */ }
  }, [value]);

  useLayoutEffect(() => {
    const media = matchMedia(system);
    const sync = () => { if (value.mode === "system") paint(value); };
    const toggle = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.code === "KeyS" && !event.repeat && !event.isComposing) {
        event.preventDefault();
        change({ preset: value.preset === "ant" ? "boardui" : "ant" });
      }
    };
    media.addEventListener("change", sync);
    window.addEventListener("keydown", toggle);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("keydown", toggle);
    };
  }, [change, value]);

  const color = value.accent.kind === "custom" ? value.accent.hex :
    value.accent.kind === "preset" ? value.accent.hue : "default";
  return (
    <>
      <div className="flex gap-2" role="group" aria-label="设计风格">
        {(["boardui", "ant"] as const).map(id => (
          <Button key={id} className="flex-1" aria-pressed={id === value.preset}
            variant={id === value.preset ? "primary" : "secondary"} onClick={() => change({ preset: id })}>
            {id === "boardui" ? "BoardUI" : "Ant"}
          </Button>
        ))}
      </div>
      <Select label="明暗模式" selectedKey={value.mode} onSelectionChange={key => {
        if (key === "light" || key === "dark" || key === "system") change({ mode: key });
      }}>
        <SelectItem id="light">浅色</SelectItem>
        <SelectItem id="dark">深色</SelectItem>
        <SelectItem id="system">跟随系统</SelectItem>
      </Select>
      <Select label="品牌色" selectedKey={color} onSelectionChange={key => {
        const hue = hues.find(h => h === key);
        change({ accent: hue ? { kind: "preset", hue } : { kind: "default" } });
      }}>
        <SelectItem id="default">预设默认</SelectItem>
        {hues.map(hue => <SelectItem key={hue} id={hue}>{hue}</SelectItem>)}
        {value.accent.kind === "custom" && <SelectItem id={color} isDisabled>{color}</SelectItem>}
      </Select>
      <Switch isSelected={rtl} onChange={setRtl}>从右向左布局</Switch>
      <p className="text-body-2-regular text-text-secondary">输入或展开菜单时，按 <bdi dir="ltr">Alt + Shift + S</bdi> 切换风格。</p>
    </>
  );
}
