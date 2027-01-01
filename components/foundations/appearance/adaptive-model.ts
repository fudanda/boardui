export type AdaptiveMode = "auto" | "compact" | "standard" | "comfortable";
export type AdaptiveTier = "small" | "laptop" | "desktop" | "wide";
export interface AdaptiveSettings {
  mode: AdaptiveMode;
  autoCollapse: boolean;
  compactTables: boolean;
  compactSpacing: boolean;
  fitOverlays: boolean;
}

export const defaultAdaptiveSettings: AdaptiveSettings = {
  mode: "auto", autoCollapse: true, compactTables: true, compactSpacing: true, fitOverlays: true,
};

export function normalizeAdaptiveSettings(value: unknown): AdaptiveSettings {
  const data = value && typeof value === "object" ? value as Partial<AdaptiveSettings> : {};
  const { mode } = data;
  return {
    mode: mode === "compact" || mode === "standard" || mode === "comfortable" ? mode : "auto",
    autoCollapse: data.autoCollapse !== false,
    compactTables: data.compactTables !== false,
    compactSpacing: data.compactSpacing !== false,
    fitOverlays: data.fitOverlays !== false,
  };
}

// CSS pixels already reflect OS scaling and browser zoom. Keep horizontal and
// vertical constraints independent, especially on short external displays.
const sizes = {
  small:   { sidebarWidth: 208, panelWidth: 220, headerHeight: 44, tabsHeight: 32, pageGap: 12, formGap: 10, rowHeight: 36, controlHeight: 32 },
  laptop:  { sidebarWidth: 208, panelWidth: 220, headerHeight: 48, tabsHeight: 36, pageGap: 16, formGap: 12, rowHeight: 40, controlHeight: 34 },
  desktop: { sidebarWidth: 232, panelWidth: 260, headerHeight: 52, tabsHeight: 40, pageGap: 20, formGap: 16, rowHeight: 44, controlHeight: 36 },
  wide:    { sidebarWidth: 260, panelWidth: 304, headerHeight: 56, tabsHeight: 44, pageGap: 24, formGap: 20, rowHeight: 48, controlHeight: 40 },
};
export function viewportTier(width: number): AdaptiveTier {
  return width < 1280 ? "small" : width < 1536 ? "laptop" : width < 1920 ? "desktop" : "wide";
}

export function resolveAdaptiveLayout(settings: AdaptiveSettings, width: number, height: number) {
  const { mode } = settings;
  const automatic = mode === "auto";
  const tier = automatic ? viewportTier(width) :
    mode === "compact" ? "small" : mode === "standard" ? "desktop" : "wide";
  const short = height < 760;
  const vertical = automatic && short ? sizes.small : sizes[tier];
  const spacing = automatic && !settings.compactSpacing ? sizes.wide : vertical;
  const tables = automatic && !settings.compactTables ? sizes.wide : vertical;
  return {
    mode, tier, short, narrow: width < 1024,
    autoCollapse: automatic && width < 1280 && settings.autoCollapse,
    compactTables: tables.rowHeight <= 40,
    compactSpacing: spacing.pageGap <= 16,
    fitOverlays: !automatic || settings.fitOverlays,
    sidebarWidth: sizes[tier].sidebarWidth,
    panelWidth: sizes[tier].panelWidth,
    headerHeight: vertical.headerHeight,
    tabsHeight: vertical.tabsHeight,
    rowHeight: tables.rowHeight,
    pageGap: spacing.pageGap,
    formGap: spacing.formGap,
    controlHeight: spacing.controlHeight,
  };
}

export type AdaptiveLayout = ReturnType<typeof resolveAdaptiveLayout>;
