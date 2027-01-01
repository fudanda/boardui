"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Radio as AriaRadio } from "react-aria-components";
import { SettingsCard, SettingsRow, SettingsSectionLabel } from "./settings-rows";
import { Button } from "@/components/base/buttons/button";
import { NavigationLayoutPicker } from "@/components/application/dashboard/navigation-layout-picker";
import { useOptionalAppearance } from "@/components/foundations/appearance/provider";
import { presets } from "@/styles/presets/presets";
import { applyAccent, TAILWIND_RAMPS, type AccentHue } from "@/components/application/theme/accent";
import { useAccentSelection } from "@/components/application/theme/use-accent-selection";
import {
  THEME_CHANGE_EVENT,
  applyTheme,
  applyThemeWithTransition,
  cancelThemeTransition,
  useThemeMode,
  type ThemeMode,
} from "@/components/application/theme/theme-toggle";
import { RadioDot, RadioGroup } from "@/components/base/radio/radio";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { CheckCard } from "@/components/base/check-card/check-card";
import { useAdaptiveSettings, type AdaptiveSettings } from "@/components/foundations/appearance/adaptive";
import { useTemplateCopy, useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { ACCENT_OPTIONS, FONT_SIZES, THEME_CHOICES, type ThemeChoice } from "./settings-appearance-data";
import { DesignStylePreview, ThemePreview } from "./settings-appearance-preview";

// Standalone legacy settings may be mounted without the application provider.
const PREFERENCE_KEY = "fanoquench-ui:theme-preference";
const noSubscription = () => () => {};
const noPreference = () => false;
const PREFERENCE_EVENT = "fanoquench-ui:theme-preference-change";
let followsSystemFallback = false;

function readFollowsSystem(): boolean {
  try {
    return window.localStorage.getItem(PREFERENCE_KEY) === "system";
  } catch {
    return followsSystemFallback;
  }
}

function writeFollowsSystem(follow: boolean) {
  followsSystemFallback = follow;
  try {
    if (follow) window.localStorage.setItem(PREFERENCE_KEY, "system");
    else window.localStorage.removeItem(PREFERENCE_KEY);
  } catch {
    // Storage blocked: the in-memory fallback carries the choice.
  }
  window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

function subscribeFollowsSystem(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PREFERENCE_KEY) onChange();
  };
  window.addEventListener(PREFERENCE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PREFERENCE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const DARK_QUERY = "(prefers-color-scheme: dark)";

function deviceTheme(): ThemeMode {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/* ------------------------------------------------------------- pieces */

/** Label over control below 448px, side by side above (SettingsRow chrome). */
function AppearanceRow({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <div
      className={cx(
        "flex min-h-[52px] w-full flex-col items-start gap-2 py-2.5 pe-2.5",
        "@md:flex-row @md:items-center @md:justify-between @md:gap-4",
        "border-b border-separator-border last:border-b-0",
      )}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-body-regular text-text-primary">{label}</p>
        {description && <p className="text-body-2-regular text-text-secondary">{description}</p>}
      </div>
      <div className="flex max-w-full shrink-0 items-center">{children}</div>
    </div>
  ));
}

/**
 * The reflection stack that turns a round swatch into a lit sphere, as on
 * the landing page's accent dock: a bottom sheen, a blurred top dome with a
 * tighter hotspot, and a wide bounce light rising from the bottom edge.
 * Percentages of the swatch, so any size can wear it. Mount inside an
 * `overflow-hidden rounded-full` element.
 */
function AccentGloss() {
  return (
    <>
      <span aria-hidden className="absolute inset-0 bg-linear-to-b from-[#ffffff00] to-[#ffffff4d]" />
      <span
        aria-hidden
        className="absolute top-0 left-[7.7%] h-[38.5%] w-[84.6%] rounded-[50%] bg-linear-to-b from-[#ffffff80] to-[#ffffff00] blur-[0.5px]"
      />
      <span
        aria-hidden
        className="absolute top-0 left-[34.6%] h-[11.5%] w-[30.8%] rounded-[50%] bg-linear-to-b from-[#ffffff80] to-[#ffffff00] blur-[1px]"
      />
      <span
        aria-hidden
        className="absolute top-[73.1%] left-[-23.1%] h-[53.8%] w-[138.5%] rounded-[50%] bg-linear-to-b from-[#ffffff00] to-[#ffffff80] blur-[0.5px]"
      />
    </>
  );
}

export function ThemeTile({
  choice,
  label,
  tileRef,
}: {
  choice: ThemeChoice;
  label: string;
  tileRef?: (node: HTMLLabelElement | null) => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <AriaRadio ref={tileRef} value={choice} className="group flex min-w-0 cursor-pointer flex-col gap-2 outline-none">
      {({ isSelected, isFocusVisible, isHovered }) => (
        <>
          <span
            className={cx(
              "relative block aspect-[16/10] w-full overflow-hidden rounded-xl transition-shadow duration-150 ease",
              isFocusVisible
                ? "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-full"
                : isSelected
                  ? "ring-2 ring-border-focus-ring"
                  : cx("ring-1", isHovered ? "ring-border-button-hover" : "ring-border-button-default"),
            )}
          >
            <ThemePreview theme={choice} />
          </span>
          <span className="flex min-w-0 items-center gap-2 px-0.5">
            <RadioDot size="sm" selected={isSelected} />
            <span
              className={cx(
                "truncate text-body-medium",
                isSelected ? "text-text-primary" : "text-text-secondary",
              )}
            >
              {label}
            </span>
          </span>
        </>
      )}
    </AriaRadio>
  ));
}

type DesignPreset = (typeof presets)[number]["id"];

export function DesignStylePicker({ value, label, onChange, isDisabled }: {
  value: DesignPreset; label: string; onChange: (value: DesignPreset) => void; isDisabled?: boolean;
}) {
  return <SegmentedControl variant="plain" className="grid w-full grid-cols-3 gap-2.5"
    aria-label={label} isDisabled={isDisabled} selectedKeys={[value]}
    onSelectionChange={keys => {
      const preset = presets.find(item => keys.has(item.id));
      if (preset) onChange(preset.id);
    }}>
    {presets.map(({ id, name }) => (
      <SegmentedControlItem key={id} id={id} className="group min-w-0 flex-col items-start gap-2 p-0">
        <span className={cx(
          "block w-full overflow-hidden rounded-xl ring-1 ring-border-button-default",
          "group-hover:ring-border-button-hover group-data-[selected]:ring-2 group-data-[selected]:ring-border-focus-ring",
        )}>
          <DesignStylePreview preset={id} />
        </span>
        <span className="flex w-full min-w-0 items-center justify-center gap-2 text-body-medium @md:justify-start @md:px-0.5">
          <span className="hidden @md:flex"><RadioDot size="sm" selected={value === id} /></span>
          {name}
        </span>
      </SegmentedControlItem>
    ))}
  </SegmentedControl>;
}

export function AppearanceSwatches({ value, label, preset, labels, onChange, isDisabled }: {
  value: AccentHue | null; label: string; preset?: DesignPreset; labels?: Partial<Record<AccentHue, string>>;
  onChange: (value: AccentHue) => void; isDisabled?: boolean;
}) {
  return <RadioGroup
    aria-label={label} isDisabled={isDisabled}
    orientation="horizontal"
    value={value}
    onChange={(hue) => onChange(hue as AccentHue)}
    // On a phone the row is ~250px: 28px cells with no gap keep
    // all eight on one line (down to a 375px screen).
    className="flex-row flex-wrap gap-0 @md:gap-1"
  >
    {ACCENT_OPTIONS.map((option) => (
      <AriaRadio
        key={option.id}
        value={option.id}
        aria-label={labels?.[option.id] ?? option.label}
        className="flex size-7 cursor-pointer items-center justify-center rounded-full outline-none @md:size-8"
      >
        {({ isSelected, isFocusVisible, isHovered }) => (
          <span
            className={cx(
              "relative block size-[22px] overflow-hidden rounded-full @md:size-[26px]",
              "transition-[box-shadow,scale] duration-150 ease-out",
              isFocusVisible &&
                "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-secondary-default",
              isHovered && "scale-110",
            )}
            style={{
              background: preset && preset !== "fanoquench-ui" ? TAILWIND_RAMPS[option.id][500] : `radial-gradient(closest-side circle at 50% 50%, ${option.gloss[0]} 0%, ${option.gloss[1]} 100%)`,
            }}
          >
            {(!preset || preset === "fanoquench-ui") && <AccentGloss />}
            {isSelected && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset ring-text-primary"
              />
            )}
          </span>
        )}
      </AriaRadio>
    ))}
  </RadioGroup>;
}

/* --------------------------------------------------------------- page */

type AdaptiveControlsProps = {
  value: AdaptiveSettings;
  onChange: (next: AdaptiveSettings) => void;
  label: string;
  horizontal?: boolean;
  isDisabled?: boolean;
};

const displayModes = [
  ["auto", "Auto fit"],
  ["compact", "Compact"],
  ["standard", "Standard"],
  ["comfortable", "Spacious"],
] as const;

const adjustments = [
  ["autoCollapse", "Collapse sidebar on small screens"],
  ["compactTables", "Adjust table density"],
  ["compactSpacing", "Adjust page spacing"],
  ["fitOverlays", "Fit dialogs and drawers"],
] as const;

export function AdaptiveControls({ value, onChange, label, horizontal, isDisabled }: AdaptiveControlsProps) {
  const t = useTranslate();
  return <div data-slot="adaptive-controls" className="grid min-w-0 grid-cols-1 gap-2">
    <CheckCard label={label} value={value.mode} isDisabled={isDisabled}
      options={displayModes.map(([id, text]) => ({ id, label: t(text) }))}
      onChange={key => {
        const mode = displayModes.find(([id]) => id === key)?.[0];
        if (mode) onChange({ ...value, mode });
      }} />
    {value.mode === "auto" ? <>
      <p className="text-body-2-regular text-text-secondary">{t("Adjusts to the size of this window.")}</p>
      <div className="[&>div]:min-h-10 [&>div]:py-2 [&>div]:pe-0">
        {adjustments.map(([key, title]) => <SettingsRow key={key} label={t(title)}>
          <Switch aria-label={t(title)} isSelected={value[key]}
            isDisabled={isDisabled || (key === "autoCollapse" && horizontal)}
            onChange={checked => onChange({ ...value, [key]: checked })} />
        </SettingsRow>)}
      </div>
    </> : <p className="text-body-2-regular text-text-secondary">{t("Choose Auto fit to adjust the layout as you resize.")}</p>}
  </div>;
}

export function SettingsAppearance({ preferences = false }: { preferences?: boolean } = {}) {
  const localize = useTemplateCopy();
  const t = useTranslate();
  const adaptive = useAdaptiveSettings();
  const theme = useThemeMode();
  const appearance = useOptionalAppearance();
  const managed = !!appearance;
  const legacySystem = useSyncExternalStore(managed ? noSubscription : subscribeFollowsSystem, managed ? noPreference : readFollowsSystem, noPreference);
  const followsSystem = appearance ? appearance.value.mode === "system" : legacySystem;
  const choice: ThemeChoice = appearance?.value.mode ?? (followsSystem ? "system" : theme);
  const deviceIsDark = theme === "dark";

  const storedAccent = useAccentSelection();
  const color = appearance?.value.accent ?? storedAccent;
  const accent = color?.kind === "preset" ? color.hue : null;
  const [localDensity, setDensity] = useState("comfortable");
  const [localFont, setFontSize] = useState("default");
  const [localReduce, setReduceMotion] = useState(false);
  const fontSize = appearance?.value.fontSize ?? localFont;
  const reduceMotion = appearance ? appearance.value.motion === "reduced" : localReduce;
  const [tooltips, setTooltips] = useState(true);

  const tiles = useRef<Partial<Record<ThemeChoice, HTMLLabelElement | null>>>({});

  // A "System" choice left over from a visit where the theme was then
  // switched by hand (the sidebar toggle) no longer holds: drop it rather
  // than flip the theme back the moment this page opens.
  // Read off the document, not `theme`: on a hydrating render that is still
  // the server's "light".
  useEffect(() => {
    if (managed) return;
    const shown: ThemeMode = document.documentElement.classList.contains("dark") ? "dark" : "light";
    if (readFollowsSystem() && shown !== deviceTheme()) writeFollowsSystem(false);
  }, [managed]);

  // While following the device: track its changes, and let go as soon as
  // something else sets a theme that does not match it.
  useEffect(() => {
    if (managed || !followsSystem) return;
    const media = window.matchMedia(DARK_QUERY);
    const follow = () => applyTheme(media.matches ? "dark" : "light");
    const onThemeChange = (event: Event) => {
      const next = (event as CustomEvent<ThemeMode>).detail;
      if (next !== (media.matches ? "dark" : "light")) writeFollowsSystem(false);
    };
    media.addEventListener("change", follow);
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    return () => {
      media.removeEventListener("change", follow);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    };
  }, [managed, followsSystem]);

  const selectTheme = (next: ThemeChoice) => {
    if (reduceMotion || (appearance && next === "system")) cancelThemeTransition();
    if (appearance && next === "system") return appearance.change({ mode: next });
    if (!appearance) writeFollowsSystem(next === "system");
    const mode = next === "system" ? deviceTheme() : next;
    if (reduceMotion) applyTheme(mode);
    else void applyThemeWithTransition(mode, { element: tiles.current[next] ?? null });
  };

  return localize((
    <div data-slot="settings-appearance" className="@container flex w-full flex-col gap-6">
      {appearance && (
        <div className="flex flex-col gap-2">
          <SettingsSectionLabel>Design style</SettingsSectionLabel>
          <DesignStylePicker label="Design style" value={appearance.value.preset} onChange={preset => appearance.change({ preset })} />
        </div>
      )}
      {appearance && (
        <div className="flex w-full min-w-0 flex-col gap-2">
          <SettingsSectionLabel>Navigation layout</SettingsSectionLabel>
          <NavigationLayoutPicker label="Global navigation layout" value={appearance.value.navigationLayout}
            onChange={navigationLayout => appearance.change({ navigationLayout })} />
          <p className="px-3 text-body-2-regular text-text-secondary">
            Applies across the workspace. On smaller screens, navigation opens in a drawer.
          </p>
        </div>
      )}
      {preferences && appearance && (
        <SettingsCard>
          <SettingsRow label="Collapse sidebar" description="Applies to desktop sidebars.">
            <Switch aria-label="Collapse sidebar" isSelected={appearance.value.navigationCollapsed}
              isDisabled={appearance.value.navigationLayout === "horizontal"}
              onChange={navigationCollapsed => appearance.change({ navigationCollapsed })} />
          </SettingsRow>
          {([
            ["showBreadcrumbs", "Breadcrumbs"],
            ["showThemeToggle", "Theme shortcut"],
            ["showNotifications", "Notification bell"],
          ] as const).map(([key, label]) => (
            <SettingsRow key={key} label={label}>
              <Switch aria-label={label} isSelected={appearance.value[key]}
                onChange={enabled => appearance.change({ [key]: enabled })} />
            </SettingsRow>
          ))}
        </SettingsCard>
      )}
      {/* Theme */}
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-0.5">
          <SettingsSectionLabel>Theme</SettingsSectionLabel>
          <p className="w-full px-3 text-body-2-regular text-text-secondary">
            {followsSystem
              ? deviceIsDark
                ? "Following your device, which is in dark mode."
                : "Following your device, which is in light mode."
              : "Pick a theme, or let System follow your device."}
          </p>
        </div>
        <RadioGroup
          aria-label="Theme"
          orientation="horizontal"
          value={choice}
          onChange={(value) => selectTheme(value as ThemeChoice)}
          className="grid w-full grid-cols-3 gap-2.5 pt-1"
        >
          {THEME_CHOICES.map((option) => (
            <ThemeTile
              key={option.id}
              choice={option.id}
              label={option.label}
              tileRef={(node) => {
                tiles.current[option.id] = node;
              }}
            />
          ))}
        </RadioGroup>
      </div>

      {/* Accent color: a lone row, so no section label (General's Limits
          card), rather than "Accent color" over a row named "Accent". */}
      <SettingsCard>
        <AppearanceRow label="Accent color" description="Used for selection, focus and primary buttons.">
          <div className="flex flex-wrap items-center gap-1">
            {appearance && <Button size="small" variant="secondary" aria-pressed={color?.kind === "default"}
              onClick={() => appearance.change({ accent: { kind: "default" } })}>Default</Button>}
            <AppearanceSwatches label="Accent color" value={accent} preset={appearance?.value.preset}
              onChange={hue => applyAccent({ kind: "preset", hue }, "settings_modal")} />
          </div>
        </AppearanceRow>
      </SettingsCard>

      {/* Interface */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Interface</SettingsSectionLabel>
        <SettingsCard>
          {appearance ? <div className="border-b border-separator-border py-2.5 pe-3">
            <AdaptiveControls label={t("Display and layout")} value={adaptive.settings} onChange={adaptive.change}
              horizontal={appearance.value.navigationLayout === "horizontal"} />
          </div> : <AppearanceRow label="Density" description="Compact fits more rows into tables and lists.">
            <SegmentedControl
              className="max-w-full flex-wrap"
              aria-label="Interface density"
              selectedKeys={new Set([localDensity])}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next === "compact" || next === "comfortable") {
                  setDensity(next);
                }
              }}
            >
              <SegmentedControlItem id="comfortable">Comfortable</SegmentedControlItem>
              <SegmentedControlItem id="compact">Compact</SegmentedControlItem>
            </SegmentedControl>
          </AppearanceRow>}
          {/* A short select stays beside its label, as on the General page. */}
          <SettingsRow label="Font size" description="Text size across the app.">
            <Select
              aria-label="Font size"
              selectedKey={fontSize}
              onSelectionChange={key => {
                if (key === "small" || key === "default" || key === "large") {
                  if (appearance) appearance.change({ fontSize: key });
                  else setFontSize(key);
                }
              }}
              className="shrink-0"
              triggerClassName="w-auto gap-1 px-2"
            >
              {FONT_SIZES.map((option) => (
                <SelectItem key={option.id} id={option.id} textValue={option.label}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </SettingsRow>
          <SettingsRow label="Reduce motion" description="Switch themes and open panels without animation.">
            <Switch aria-label="Reduce motion" isSelected={reduceMotion} onChange={on => appearance
              ? appearance.change({ motion: on ? "reduced" : "normal" }) : setReduceMotion(on)} />
          </SettingsRow>
          {!preferences && <SettingsRow label="Show tooltips" description="Name icon buttons when you hover them.">
            <Switch aria-label="Show tooltips" isSelected={tooltips} onChange={setTooltips} />
          </SettingsRow>}
        </SettingsCard>
        {appearance && !preferences && <Button className="self-start" variant="secondary" onClick={appearance.reset}>Reset appearance</Button>}
      </div>
    </div>
  ));
}
