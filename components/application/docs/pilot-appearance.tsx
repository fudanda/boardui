"use client";

import { useLayoutEffect } from "react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { ACCENT_HUES as hues } from "@/components/application/theme/accent";
import { nextPreset, presets } from "@/styles/presets/presets";

export function PilotAppearance({ rtl, setRtl }: { rtl: boolean; setRtl: (rtl: boolean) => void }) {
  const { value, change, reset } = useAppearance();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dir = rtl ? "rtl" : "ltr";
    root.lang = rtl ? "ar" : "zh-CN";
    return () => {
      root.dir = "ltr";
      root.lang = "en-US";
    };
  }, [rtl]);

  useLayoutEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.code === "KeyS" && !event.repeat && !event.isComposing) {
        event.preventDefault();
        event.stopPropagation();
        change({ preset: nextPreset(value.preset) });
      }
    };
    window.addEventListener("keydown", toggle, true);
    return () => {
      window.removeEventListener("keydown", toggle, true);
    };
  }, [change, value]);

  const color = value.accent.kind === "custom" ? value.accent.hex :
    value.accent.kind === "preset" ? value.accent.hue : "default";
  return (
    <>
      <div className="flex flex-wrap gap-1" role="group" aria-label="设计风格">
        {presets.map(({ id, name }) => (
          <Button key={id} className="flex-1 px-1" aria-pressed={id === value.preset}
            variant={id === value.preset ? "primary" : "secondary"} onClick={() => change({ preset: id })}>
            {name}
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
      <Select label="界面密度" selectedKey={value.density} onSelectionChange={key =>
        change({ density: key === "compact" ? "compact" : "comfortable" })}>
        <SelectItem id="comfortable">舒适</SelectItem>
        <SelectItem id="compact">紧凑</SelectItem>
      </Select>
      <Select label="字号" selectedKey={value.fontSize} onSelectionChange={key =>
        change({ fontSize: key === "large" || key === "small" ? key : "default" })}>
        <SelectItem id="small">小</SelectItem>
        <SelectItem id="default">标准</SelectItem>
        <SelectItem id="large">大</SelectItem>
      </Select>
      <Switch isSelected={value.motion === "reduced"} onChange={on => change({ motion: on ? "reduced" : "normal" })}>减少动效</Switch>
      <Switch isSelected={rtl} onChange={setRtl}>从右向左布局</Switch>
      <Button variant="secondary" onClick={reset}>恢复默认外观</Button>
      <p className="text-body-2-regular text-text-secondary">输入或展开菜单时，按 <bdi dir="ltr">Alt + Shift + S</bdi> 切换风格。</p>
    </>
  );
}
