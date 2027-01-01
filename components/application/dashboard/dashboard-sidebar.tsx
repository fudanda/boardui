"use client";

import { dashboardSidebarWidth } from "@/components/application/dashboard/navigation-adaptive";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  RiAddFill,
  RiAsterisk,
  RiBankLine,
  RiCalendarLine,
  RiChatAiLine,
  RiChatSmile3Fill,
  RiCloseLine,
  RiCustomerServiceLine,
  RiFolderLine,
  RiFolderOpenLine,
  RiGuideLine,
  RiHome7Fill,
  RiHomeLine,
  RiImageAiLine,
  RiKanbanView2,
  RiMegaphoneLine,
  RiRobot2Line,
  RiSearchLine,
  RiSettings4Line,
  RiSideBarFill,
  RiUserSmileLine,
} from "@remixicon/react";
import { useNavigationHost } from "@/components/foundations/navigation/navigation-host";
import { Button as AriaButton } from "react-aria-components";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Kbd } from "@/components/base/kbd/kbd";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { cx } from "@/utils/cx";
import { DashboardTeamMenu } from "./dashboard-team-menu";
import {
  TEAM_SETTINGS_PAGES,
  TEAM_SUPPORT_PAGE,
  teamMenuLinks as teamMenuLinksFor,
  teamSettingsNavKey,
  teamSettingsNavTab,
  useTeamSettingsBase,
} from "./dashboard-team-links";
import { DashboardUserMenu } from "./dashboard-user-menu";
import { Collapsible, NavItem, NavSection, NavRows, SectionRows, SidebarScroll, NavPickContext, rowOwns } from "./navigation-menu";
import type { IconComponent, DashboardNavItem, DashboardNavTab, DashboardNavSection, DashboardNavKey, DashboardNavSubItem, DashboardSidebarProps } from "./navigation-menu";
export type { DashboardNavItem, DashboardNavTab, DashboardNavSection, DashboardNavKey, DashboardNavSubItem, DashboardSidebarProps } from "./navigation-menu";
export { DashboardSidebarMenu } from "./navigation-menu";

/**
 * Figma sources:
 *   expanded  → Board UI → sidebars (node 5319:16265: Home tab open
 *               5319:15893, Chat tab open 5319:15987)
 *   collapsed → Board UI → Sidebar (node 3768:3382)
 *
 * Floating sidebar panel. Expanded: 260px wide, radius/3xl (24px), white 1px
 * border, "Background/Sidebar Elevation" shadow, bg background/secondary.
 * Everything sits 6px inside the panel's edge (the border and 5px of
 * padding): the tab row fills that width, and the profile row, Quick Search,
 * the rows and the bottom block are inset 6px more, which makes them 236px
 * wide. The tab row's 18px radius and those 6px make the panel's 24px, so it
 * caps the panel concentrically. Collapsed: 60px wide (36px icon items, 12px on each side); collapse
 * button sits centered above the workspace avatar, quick search becomes a
 * 36px neutral-200 square, nav items become icon-only squares, the team card
 * reduces to its avatar.
 *
 * The two states morph into each other: the panel width animates while
 * labels / badges / kbd collapse via max-width + opacity.
 *
 * Its rows sit behind three tabs at its top: Home (the dashboards and the
 * profile), Chat (the agent's actions over its threads) and Team, which lists
 * the six team settings pages. The team menu's People, Billing, Company
 * Details, Integrations, Notifications and Account Details rows link to the
 * same pages. A screen can bring its own `tabs`, or `items` for one flat list
 * without tabs.
 *
 * Each tab says what sits between the tab row and its rows (`header`). Home
 * keeps the user menu and Quick Search. Chat has neither: its rows start
 * right under the tab row, and the collapse control sits beside the first
 * one. Team shows the team's menu in the user menu's place, so the team card
 * at the bottom is left out there.
 */

const DASHBOARD_ROWS: DashboardNavItem[] = [
  { key: "home", label: "Home", icon: RiHomeLine, href: "/templates/dashboard", badge: 152 },
  { key: "project-board", label: "Project board", icon: RiKanbanView2, href: "/templates/project-board" },
  { key: "marketing", label: "Marketing", icon: RiMegaphoneLine, href: "/templates/marketing" },
  { key: "calendar", label: "Calendar", icon: RiCalendarLine, href: "/templates/calendar" },
  { key: "finance", label: "Finance", icon: RiBankLine, href: "/templates/finance" },
  { key: "medical", label: "Medical Report", icon: RiAsterisk, href: "/templates/medical-profile" },
];

const AI_ROWS: DashboardNavItem[] = [
  { key: "ai-chat", label: "AI Chat", icon: RiChatAiLine, href: "/templates/ai-chat" },
  { key: "ai-image", label: "AI Image Generation", icon: RiImageAiLine, href: "/templates/ai-image-generation" },
];

const PROFILE_ROW: DashboardNavItem = {
  key: "profile",
  label: "Profile",
  icon: RiUserSmileLine,
  href: "/templates/ai-profile",
};

/** The Chat tab's own rows (Figma node 5319:15987). New agent starts on the AI chat screen. */
const CHAT_ROWS: DashboardNavItem[] = [
  { key: "new-agent", label: "New agent", icon: RiAddFill, href: "/templates/ai-chat" },
  { key: "automations", label: "Automations", icon: RiRobot2Line },
  { key: "customize", label: "Customize", icon: RiGuideLine },
];

const FOLDER = { icon: RiFolderLine, openIcon: RiFolderOpenLine };

/**
 * An emoji in a row icon's place, the way Notion marks a page: the same 20px
 * box as the line icons, open or closed alike.
 */
function emojiIcon(emoji: string): IconComponent {
  function EmojiIcon({ className, "aria-hidden": hidden }: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
    return (
      <span aria-hidden={hidden} className={cx(className, "grid place-items-center text-[16px] leading-none")}>
        {emoji}
      </span>
    );
  }
  return EmojiIcon;
}

const EMOJI_FOLDER = (emoji: string) => ({ icon: emojiIcon(emoji) });

/**
 * Sample threads for the Chat tab's Recents: four folders, one open on its threads.
 * Every thread opens a template, so nothing in the list is decoration. The AI
 * screens' threads are keyed by the scenario's id, so a screen marks its
 * thread with `selected`. The folder that holds the current thread opens by
 * itself, and then it alone is open.
 */
const REPOSITORY_ROWS: DashboardNavItem[] = [
  {
    key: "repo-vibl",
    label: "vibl coding project",
    ...FOLDER,
    defaultOpen: true,
    children: [
      { key: "landing-page-design", label: "landing page design", href: "/templates/ai-chat", badge: "34m" },
      { key: "image-generation", label: "image generation", href: "/templates/ai-image-generation", badge: "now" },
      { key: "coding-scenario", label: "coding scenario", href: "/templates/ai-chat", badge: "now" },
    ],
  },
  {
    key: "repo-trips",
    label: "trips in 2026",
    ...EMOJI_FOLDER("✈️"),
    children: [
      { key: "london-weather-week", label: "london weather this week", href: "/templates/gen-ui-weather", badge: "now" },
      { key: "london-meat-restaurants", label: "london meat restaurants", href: "/templates/gen-ui-restaurants", badge: "5m" },
      { key: "london-theatre-hotels", label: "hotels for a theatre weekend", href: "/templates/gen-ui-hotels", badge: "1h" },
      { key: "london-cinema-tonight", label: "films around soho tonight", href: "/templates/gen-ui-cinemas", badge: "2h" },
      { key: "london-saturday-sights", label: "saturday without the crowds", href: "/templates/gen-ui-things-to-do", badge: "3h" },
    ],
  },
  {
    key: "repo-dinner",
    label: "dinner plans",
    ...EMOJI_FOLDER("🍽️"),
    children: [
      { key: "steak-for-four", label: "steak for four tomorrow", href: "/templates/gen-ui-restaurants-booking", badge: "5m" },
      { key: "sunday-meat", label: "meat on a sunday", href: "/templates/gen-ui-restaurants-filters", badge: "1d" },
      { key: "meat-day-friday", label: "a day of meat on friday", href: "/templates/gen-ui-restaurants-itinerary", badge: "2d" },
      { key: "steak-compare", label: "steak for dad's 60th", href: "/templates/gen-ui-restaurants-compare", badge: "1d" },
      { key: "sunday-roast", label: "sunday roast with my parents", href: "/templates/gen-ui-restaurants-single", badge: "2d" },
    ],
  },
  {
    key: "repo-weather",
    label: "weather checks",
    ...EMOJI_FOLDER("🌦️"),
    children: [
      { key: "miami-storms-week", label: "miami storms this week", href: "/templates/gen-ui-weather-storm", badge: "1h" },
      { key: "manchester-rain-week", label: "rain in manchester this week", href: "/templates/gen-ui-weather-rain", badge: "3h" },
      { key: "edinburgh-weather-week", label: "edinburgh weather this week", href: "/templates/gen-ui-weather-cloudy", badge: "1d" },
      { key: "oslo-snow-weekend", label: "snow in oslo this weekend", href: "/templates/gen-ui-weather-snow", badge: "2d" },
      { key: "san-francisco-fog", label: "san francisco fog", href: "/templates/gen-ui-weather-fog", badge: "3d" },
    ],
  },
  {
    key: "repo-moving",
    label: "moving to london",
    ...EMOJI_FOLDER("📦"),
    children: [
      { key: "kings-cross-flats", label: "two-beds near king's cross", href: "/templates/gen-ui-flats", badge: "1d" },
      { key: "kings-cross-gyms", label: "gyms that take drop-ins", href: "/templates/gen-ui-gyms", badge: "2d" },
    ],
  },
];

/** The Pro dashboard's navigation as one flat list, the default set without tabs. */
export const DASHBOARD_NAV: DashboardNavItem[] = [...DASHBOARD_ROWS, ...AI_ROWS, PROFILE_ROW];

const HOME_TAB: DashboardNavTab = {
  key: "home",
  label: "Home",
  icon: RiHome7Fill,
  items: [...DASHBOARD_ROWS, PROFILE_ROW],
};

const CHAT_TAB: DashboardNavTab = {
  key: "chat",
  label: "Chat",
  icon: RiChatSmile3Fill,
  header: "none",
  items: CHAT_ROWS,
  sections: [{ key: "recents", title: "Recents", items: REPOSITORY_ROWS }],
};

/**
 * The default tabs, the same on every screen: Home holds the dashboards and
 * the profile, Chat the agent's actions over its threads, Team the settings
 * pages. A screen with rows of its own maps over these and passes the result
 * as `tabs`.
 */
export const DASHBOARD_NAV_TABS: DashboardNavTab[] = [HOME_TAB, CHAT_TAB, teamSettingsNavTab()];

/** Every thread's route as boardui.com hosts it: "/templates/gen-ui-weather-storm". */
const THREAD_ROUTES = new Set(
  REPOSITORY_ROWS.flatMap((row) => row.children ?? []).flatMap((child) => (child.href ? [child.href] : [])),
);

/**
 * The threads' links, read off the current URL the way the settings base is.
 * On boardui.com the template routes sit under /templates. An installed chat
 * template ships each route as a folder of its own at the app's root, so on
 * one of those pages (with an optional language prefix) a thread's
 * /templates/gen-ui-weather-storm opens /gen-ui-weather-storm, beside it.
 * Anywhere else the hosted paths stay.
 */
function useThreadHref(): (href: string) => string {
  const pathname = useNavigationHost().pathname ?? "";
  const match = pathname.match(/^((?:\/[a-z]{2}(?:-[a-zA-Z]{2,4})?)?)(\/[^/]+)\/?$/);
  const base = match && THREAD_ROUTES.has(`/templates${match[2]}`) ? match[1] : null;
  return (href) => (base !== null && href.startsWith("/templates/") ? `${base}${href.slice("/templates".length)}` : href);
}

/**
 * The tab row, Figma node 5319:15895: a 36px track holding a 32px thumb, 2px
 * inside it on every side and 2px from the tabs beside it.
 */
/** The open tab is 82px wide however short its label is. */
const TAB_OPEN_WIDTH = 82;
/** What a label too long for that keeps on each side: "Home", the widest one drawn, leaves 8px. */
const TAB_OPEN_INSET = 8;
const TAB_ICON = 20;
/** The track's padding, and the space between two tabs. */
const TAB_GAP = 2;
/**
 * The thumb's two effects. Raw Figma values, no token yet: a (0, 3) blur 4
 * drop shadow at 4% black over shadow/2xs, (0, 1) at 5% black.
 */
const TAB_THUMB_SHADOW = "shadow-[0_3px_4px_0_rgb(0_0_0/0.04),0_1px_0_0_rgb(0_0_0/0.05)]";
/** One curve and length for the thumb, the labels and the tabs they push along. */
const TAB_MORPH = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * The tabs, the open one and how to open another, shared by the tab row at
 * the very top and the rows under Quick Search. The profile row and the
 * search sit between the two, so they are tied by this context and by ids,
 * not by one wrapping element.
 */
const NavTabsContext = createContext<{
  tabs: DashboardNavTab[];
  active: DashboardNavTab;
  open: (key: string) => void;
  idFor: (part: "tab" | "panel", key: string) => string;
} | null>(null);

/** Whether `key` is the tab itself, one of its rows or a row nested under one. */
const tabOwns = (tab: DashboardNavTab, key: string) =>
  tab.key === key ||
  tab.items.some((item) => rowOwns(item, key)) ||
  (tab.sections ?? []).some((section) => section.items.some((item) => rowOwns(item, key)));

/**
 * Holds which tab is open. The tab holding the current page opens first;
 * picking another swaps the rows without leaving the page.
 */
function NavTabsRoot({ tabs, selected, children }: { tabs: DashboardNavTab[]; selected: string; children: ReactNode }) {
  const baseId = useId();
  const owner = tabs.find((tab) => tabOwns(tab, selected)) ?? tabs[0];
  // A pick holds for the page it was made on: a new page opens its own tab.
  const [pick, setPick] = useState<{ tab: string; selected: string } | null>(null);
  const picked = pick?.selected === selected ? tabs.find((tab) => tab.key === pick.tab) : undefined;
  const active = picked ?? owner;
  return (
    <NavTabsContext
      value={{
        tabs,
        active,
        open: (key) => setPick({ tab: key, selected }),
        idFor: (part, key) => `${baseId}-${part}-${key}`,
      }}
    >
      {children}
    </NavTabsContext>
  );
}

/** The top of the sidebar: as it is without tabs, inside the tabs' state with them. */
function NavRoot({ tabs, selected, children }: { tabs?: DashboardNavTab[]; selected: string; children: ReactNode }) {
  if (!tabs || tabs.length === 0) return children;
  return (
    <NavTabsRoot tabs={tabs} selected={selected}>
      {children}
    </NavTabsRoot>
  );
}

/**
 * The tab row. The open tab takes a fixed width and the rest share what is
 * left, so the row always fills the sidebar.
 *
 * A switch is one movement: the thumb slides to the picked tab while that
 * tab's label opens and the old one's closes, and the tabs trade widths under
 * it. The thumb's place is worked out from the open tab's width, not read off
 * the moving tabs, so it travels straight to where it ends up.
 *
 * It is a tablist by hand: one tab in the focus order, the arrow keys, Home
 * and End move along it and open the tab they land on. React Aria's Tabs
 * would need to wrap the profile row and the search too, and it renders
 * everything inside it a second time, hidden, to collect its tabs.
 *
 * A tab that is not open shows only its icon, so pointing at it (or focusing
 * it) fills it a step darker than the track, darkens its icon and names it in
 * a tooltip. Figma draws neither state; the fill is the thumb's own pill, 32px
 * tall on a 16px radius.
 *
 * In the collapsed rail the row folds away and the open tab's icons stay.
 */
function NavTabList({ folded }: { folded: boolean }) {
  const localize = useTemplateCopy();
  const state = useContext(NavTabsContext);

  const labelNodes = useRef(new Map<string, HTMLSpanElement>());
  const labelObserver = useRef<ResizeObserver | null>(null);
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});

  const measure = useCallback(() => {
    const next: Record<string, number> = {};
    labelNodes.current.forEach((node, key) => {
      // The used width, which a scaled preview leaves alone. A sidebar that is
      // not on screen (the closed drawer) has none yet and stays unmeasured.
      const width = parseFloat(getComputedStyle(node).width);
      // Rounded up to an even number: the icon and label are centred in the
      // thumb, and an odd slot would leave the icon on a half pixel.
      if (Number.isFinite(width)) next[key] = Math.ceil(width / 2) * 2;
    });
    setLabelWidths((previous) =>
      Object.keys(previous).length === Object.keys(next).length &&
      Object.keys(next).every((key) => previous[key] === next[key])
        ? previous
        : next,
    );
  }, []);

  // One observer for every label. A font arriving or a language change
  // resizes them, and a translated page hands over new tabs on every render,
  // so each label joins as it attaches and reports its first size from there.
  useIsomorphicLayoutEffect(() => {
    const observer = new ResizeObserver(measure);
    labelObserver.current = observer;
    labelNodes.current.forEach((node) => observer.observe(node));
    measure();
    return () => {
      observer.disconnect();
      labelObserver.current = null;
    };
  }, [measure]);

  if (!state) return null;
  const { tabs, active, open, idFor } = state;
  const activeIndex = tabs.indexOf(active);
  const others = tabs.length - 1;

  // Until the open tab's label is measured, the tab keeps its natural width
  // and carries the fill itself; the thumb takes over at the same size.
  const labelWidth = labelWidths[active.key];
  const measured = labelWidth !== undefined;
  // The label's slot includes its 6px from the icon.
  const openWidth = Math.max(TAB_OPEN_WIDTH, TAB_OPEN_INSET * 2 + TAB_ICON + (labelWidth ?? 0));
  // The thumb starts past the track's padding and every tab before the open
  // one, each as wide as an equal share of the room the open tab leaves.
  const thumbStart =
    others > 0
      ? `calc(${TAB_GAP}px + ${activeIndex} * ((100% - ${TAB_GAP * 2}px - var(--tab-open) - ${others * TAB_GAP}px) / ${others} + ${TAB_GAP}px))`
      : `${TAB_GAP}px`;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const next =
      event.key === forward
        ? (activeIndex + 1) % tabs.length
        : event.key === back
          ? (activeIndex + others) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? others
              : -1;
    if (next < 0) return;
    event.preventDefault();
    open(tabs[next].key);
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return localize((
    <div
      inert={folded || undefined}
      className={cx(
        "grid w-full transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
        folded ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
      )}
    >
      {/* Clipped on the block axis only, for the fold: the thumb's shadow
          reaches a little past the track's sides. The 6px under the track is
          half of its 12px to the profile row and holds the shadow's fall. */}
      <div className="min-h-0 overflow-y-clip">
        <div className="pb-1.5">
          <div
            className="relative w-full rounded-[18px] bg-background-tertiary-default"
            style={{ "--tab-open": `${openWidth}px` } as CSSProperties}
          >
            {measured && (
              <span
                aria-hidden
                className={cx(
                  "pointer-events-none absolute top-0.5 h-8 rounded-2xl bg-foreground-full",
                  TAB_THUMB_SHADOW,
                  "transition-[inset-inline-start,width]",
                  TAB_MORPH,
                )}
                style={{
                  insetInlineStart: thumbStart,
                  width: others > 0 ? "var(--tab-open)" : `calc(100% - ${TAB_GAP * 2}px)`,
                }}
              />
            )}
            <div
              role="tablist"
              aria-label="Sections"
              aria-orientation="horizontal"
              onKeyDown={onKeyDown}
              className="relative flex w-full items-center gap-0.5 p-0.5"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.key === active.key;
                return (
                  // Every tab keeps the same wrapper, open or not, so the
                  // button is never remounted mid-switch; the open tab's
                  // tooltip is only switched off. The button is React Aria's
                  // for the tooltip to hang on, drawn as a tab.
                  <TooltipTrigger key={tab.key} isDisabled={isActive}>
                  <AriaButton
                    id={idFor("tab", tab.key)}
                    aria-controls={idFor("panel", tab.key)}
                    excludeFromTabOrder={!isActive}
                    onPress={() => open(tab.key)}
                    render={(domProps) => <button {...domProps} role="tab" aria-selected={isActive} />}
                    className={cx(
                      "group flex cursor-pointer items-center justify-center outline-none",
                      "transition-[flex-grow,flex-basis,background-color]",
                      TAB_MORPH,
                      "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-inset",
                      // Every tab is the thumb's size, 32px on a 16px radius,
                      // so the hover fill is the same pill as the open tab's.
                      "h-8 rounded-2xl",
                      !isActive && "hover:bg-background-tertiary-hover/55",
                      isActive && !measured && cx("min-w-[82px] bg-foreground-full px-2", TAB_THUMB_SHADOW),
                    )}
                    style={{
                      flex: isActive && others > 0 ? (measured ? "0 0 var(--tab-open)" : "0 0 auto") : "1 0 0px",
                    }}
                  >
                    {/* In the light theme every tab's icon is the same grey, the
                        open one's too: only the label is dark. In the dark
                        theme that grey sinks into the thumb, so the open
                        tab's icon has a token of its own: the same grey in
                        light, a brighter one in dark. */}
                    <Icon
                      className={cx(
                        "size-5 shrink-0 transition-colors duration-150 ease",
                        isActive
                          ? "text-foreground-icon-sidebar-tab"
                          : "text-foreground-icon-tertiary group-hover:text-foreground-icon-secondary",
                      )}
                      aria-hidden
                    />
                    <span
                      className={cx(
                        // A button centres its text; the label starts 6px after the icon.
                        "overflow-hidden text-start transition-[width,opacity]",
                        TAB_MORPH,
                        isActive ? "opacity-100" : "w-0 opacity-0",
                      )}
                      style={measured ? { width: isActive ? labelWidths[tab.key] : 0 } : undefined}
                    >
                      <span
                        ref={(node) => {
                          if (!node) return;
                          labelNodes.current.set(tab.key, node);
                          labelObserver.current?.observe(node);
                          return () => {
                            if (labelNodes.current.get(tab.key) === node) labelNodes.current.delete(tab.key);
                            labelObserver.current?.unobserve(node);
                          };
                        }}
                        className="inline-block ps-1.5 text-body-medium whitespace-nowrap text-text-primary"
                      >
                        {tab.label}
                      </span>
                    </span>
                  </AriaButton>
                  <Tooltip placement="bottom">{tab.label}</Tooltip>
                  </TooltipTrigger>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  ));
}

/**
 * The open tab's rows. Every tab's rows stay mounted in one grid cell, so the
 * list keeps the height of its longest tab and nothing below it jumps; on a
 * switch they cross-fade in place. A search looks
 * through every tab's rows at once, nested ones included, in one flat list.
 */
function NavTabPanels({
  query,
  selected,
  collapsed,
  secondaryMatch,
  besideControl,
  bareLift,
}: {
  query: string;
  selected: string;
  collapsed: boolean;
  secondaryMatch: boolean;
  /**
   * Whether the sidebar's collapse (or close) control sits on the first row's
   * line when a tab has no header. That row then stops 8px short of the 20px
   * control.
   */
  besideControl: boolean;
  /**
   * How far a tab with no header sits above the others, in px: up over the
   * top rows it has none of, so its first row is centred on the top row's line.
   */
  bareLift: number;
}) {
  const state = useContext(NavTabsContext);
  if (!state) return null;
  const { tabs, active, idFor } = state;
  const activeIndex = tabs.indexOf(active);
  const searching = query !== "";

  return (
    <>
      <div className={cx("grid w-full", searching && "hidden")}>
        {tabs.map((tab, index) => {
          const offset = index - activeIndex;
          return (
            <div
              key={tab.key}
              role="tabpanel"
              id={idFor("panel", tab.key)}
              aria-labelledby={idFor("tab", tab.key)}
              inert={offset !== 0 || undefined}
              // Each tab's rows stay where they belong whichever tab is
              // open, a tab with no header that much higher, so a switch
              // moves nothing: the rows only cross-fade.
              style={tab.header === "none" && bareLift > 0 ? { marginTop: -bareLift } : undefined}
              className={cx(
                "col-start-1 row-start-1 flex w-full min-w-0 flex-col gap-6",
                // A cross-fade in place with no travel, sideways or up: both
                // read as a jump. The leaving rows go quickly; the arriving
                // ones follow them in.
                "transition-opacity ease-out motion-reduce:transition-none",
                offset === 0 ? "opacity-100 delay-100 duration-300" : "pointer-events-none opacity-0 duration-150",
              )}
            >
              <div
                className={cx(
                  "flex w-full flex-col gap-1",
                  tab.header === "none" && besideControl && !collapsed && "[&>:first-child]:w-[calc(100%-28px)]",
                )}
              >
                <NavRows items={tab.items} query="" selected={selected} collapsed={collapsed} secondaryMatch />
              </div>
              {tab.sections?.map((section) => (
                <NavSection key={section.key} section={section} selected={selected} collapsed={collapsed} />
              ))}
            </div>
          );
        })}
      </div>

      {searching && (
        <div className="flex w-full flex-col gap-1">
          <NavRows
            items={tabs.flatMap((tab) => [
              ...tab.items,
              ...(tab.sections ?? []).flatMap((section) => section.items),
            ])}
            query={query}
            selected={selected}
            collapsed={collapsed}
            secondaryMatch={secondaryMatch}
          />
        </div>
      )}
    </>
  );
}

/**
 * The collapse control's glyph (Figma node 5319:16187): Remix side-bar-fill in
 * the tertiary icon grey, pressed into the panel by a 1px highlight under it
 * and a 1px shade inside its top edge. CSS has no inner shadow for a glyph, so
 * both come from one SVG filter. The shade is a raw Figma value, 8% black, no
 * token yet; the highlight is the panel's own white edge, which turns with the
 * theme.
 */
function CollapseGlyph({ className }: { className?: string }) {
  // useId's punctuation is not safe inside url(#…).
  const filterId = `sidebar-emboss-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dy="1" result="lowered" />
          <feFlood style={{ floodColor: "var(--color-border-button-white)" }} result="light" />
          <feComposite in="light" in2="lowered" operator="in" result="highlight" />
          <feComposite in="SourceAlpha" in2="lowered" operator="out" result="rim" />
          <feFlood floodColor="#000" floodOpacity="0.08" result="dark" />
          <feComposite in="dark" in2="rim" operator="in" result="shade" />
          <feMerge>
            <feMergeNode in="highlight" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shade" />
          </feMerge>
        </filter>
      </svg>
      <RiSideBarFill className={className} style={{ filter: `url(#${filterId})` }} aria-hidden />
    </>
  );
}

/**
 * The sidebar with its defaults filled in: the three tabs unless the screen
 * brings `tabs` or `items`, and the team menu, Team tab and Support row wired
 * to the settings routes. On a settings route those links follow its base
 * (`/settings` in an installed app), and the page's row in the Team tab is
 * the selected one.
 */
export function DashboardSidebar(props: DashboardSidebarProps = {}) {
  const base = useTeamSettingsBase();
  const { pathname } = useNavigationHost();
  const settings = props.teamMenuLinks?.Billing ?? props.items?.find(item => item.key === "team-settings")?.href;
  const current = settings && TEAM_SETTINGS_PAGES.find(item => pathname === settings + item.path);
  const page = TEAM_SETTINGS_PAGES.find((item) => item.menuLabel === props.teamMenuSelected);
  return (
    <SidebarPanel
      {...props}
      tabs={props.items || props.sections ? undefined : (props.tabs ?? [HOME_TAB, CHAT_TAB, teamSettingsNavTab(base)])}
      teamMenuLinks={props.teamMenuLinks ?? teamMenuLinksFor(settings ?? base)}
      teamMenuSelected={props.teamMenuSelected ?? (current ? current.menuLabel : undefined)}
      supportHref={props.supportHref ?? `${base}${TEAM_SUPPORT_PAGE.path}`}
      selected={page ? teamSettingsNavKey(page.key) : props.selected}
    />
  );
}

/** The panel inside its tabs' state, so the panel itself can read the open tab. */
function SidebarPanel(props: DashboardSidebarProps) {
  return (
    <NavRoot tabs={props.tabs} selected={props.selected ?? "home"}>
      <SidebarBody {...props} />
    </NavRoot>
  );
}

function SidebarBody({
  menuHeader,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  sections,
  onItemSelect,
  searchShortcut = true,
  label,
  onSupportSelect,
  showSupport = true,
  onSettingsSelect,
  mobile = false,
  onClose,
  fluid = false,
  showThemeToggle = true,
  selected = "home",
  items = sections ? [] : DASHBOARD_NAV,
  flat = false,
  className,
  tabs,
  teamMenuLinks,
  teamMenuSelected,
  supportHref,
  onSubItemSelect,
}: DashboardSidebarProps) {
  const localize = useTemplateCopy();
  const resolveHref = useThreadHref();
  const nav = useContext(NavTabsContext);
  // What the open tab puts over its rows; without tabs, the user menu and search.
  const header = nav?.active.header ?? "user";
  const bare = header === "none";
  const menuOnly = menuHeader !== undefined;
  const hasSearch = !menuOnly && !bare;
  const showsUser = !nav || nav.tabs.some((tab) => (tab.header ?? "user") === "user");
  const showsTeam = nav?.tabs.some((tab) => tab.header === "team") ?? false;
  const [ownCollapsed, setOwnCollapsed] = useState(false);
  const collapsedState = controlledCollapsed ?? ownCollapsed;
  const setCollapsed = useCallback((next: boolean) => {
    if (controlledCollapsed === undefined) setOwnCollapsed(next);
    onCollapsedChange?.(next);
  }, [controlledCollapsed, onCollapsedChange]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings: SettingsModal } = useNavigationHost();
  const [suppressUserHover, setSuppressUserHover] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState("");
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const searchFieldRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const collapsed = mobile ? false : collapsedState;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matches = (label: string) => label.toLocaleLowerCase().includes(normalizedQuery);
  const secondaryMatch = matches("Settings") || (showSupport && matches("Support"));

  const activateSearch = useCallback(() => {
    if (!mobile && collapsed) setCollapsed(false);
    setSearchActive(true);
  }, [mobile, collapsed, setCollapsed]);

  const deactivateSearch = useCallback((restoreFocus: boolean) => {
    setQuery("");
    setSearchActive(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => searchTriggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!searchActive) return;
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [searchActive]);

  useEffect(() => {
    if (!searchActive) return;

    const onOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Node && searchFieldRef.current?.contains(target)) return;
      deactivateSearch(false);
    };

    document.addEventListener("click", onOutsideClick);
    return () => document.removeEventListener("click", onOutsideClick);
  }, [deactivateSearch, searchActive]);

  useEffect(() => {
    // A tab without the search leaves the shortcut to the browser.
    if (!hasSearch || !searchShortcut) return;
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key.toLocaleLowerCase() === "l" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        activateSearch();
      }
    };

    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [activateSearch, hasSearch, searchShortcut]);

  // Bare tabs borrow the header's space, so they must scroll as a single panel.
  const pinHeader = !!onItemSelect && !tabs?.some(tab => tab.header === "none");
  const scroll = { embedded: !!onItemSelect, flat, selected, collapsed, searching: searchActive };
  const navigation = (
    <nav className={cx("mt-3 flex w-full shrink-0 flex-col", !tabs && "gap-1")}>
      {tabs ? (
        <NavTabPanels
          query={normalizedQuery}
          selected={selected}
          collapsed={collapsed}
          secondaryMatch={secondaryMatch}
          besideControl={!(mobile && flat)}
          // Up past the search and its 12px (where there is one) and
          // the 12px over it, onto the top row's line, centred on it:
          // the collapse control stays exactly where every tab has
          // it, so a 36px row on the 32px line starts 2px above it.
          // The rail drops those rows for such a tab instead.
          bareLift={collapsed ? 0 : ((mobile && flat ? 36 : 32) + 36) / 2 + 12 + (flat ? 0 : 48)}
        />
      ) : (
        <SectionRows
          items={items}
          sections={sections}
          query={normalizedQuery}
          selected={selected}
          collapsed={collapsed}
          secondaryMatch={secondaryMatch}
        />
      )}
    </nav>
  );
  const teamOnTop = header === "team";
  // Support and Settings, drawn once over the team card and once without it.
  const secondaryNav = (
    <nav className="flex w-full flex-col gap-1">
      {showSupport && matches("Support") && (
        <NavItem
          icon={RiCustomerServiceLine}
          label="Support"
          href={supportHref}
          onClick={onSupportSelect}
          isSelected={selected === "support"}
          collapsed={collapsed}
        />
      )}
      {(SettingsModal || onSettingsSelect) && matches("Settings") && (
        <NavItem
          icon={RiSettings4Line}
          label="Settings"
          collapsed={collapsed}
          onClick={onSettingsSelect ?? (() => setSettingsOpen(true))}
        />
      )}
    </nav>
  );

  return localize((
    <aside data-slot="sidebar" aria-label={label}
      className={cx(
        "flex h-full shrink-0 flex-col justify-between overflow-hidden",
        // 6px from the panel's outer edge to the tab row: the 1px border and
        // 5px of padding, or 6px of padding where there is no border.
        flat
          ? "bg-background-full p-1.5"
          : "rounded-[var(--fanoquench-ui-app-panel,var(--radius-3xl))] border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar",
        "transition-[width] duration-300 ease-in-out",
        // Collapsed rail keeps the 60px spec: those 6px and the content's own
        // 6px on each side leave an exactly 36px column, so the w-9 (36px)
        // icon items center.
        collapsed ? "w-[60px]" : fluid ? "w-full lg:w-[260px]" : menuOnly ? dashboardSidebarWidth : "w-[260px]",
        className,
      )}
    >
      {/* `overflow-y: auto` forces the x axis to clip too, and this box hugs
          its contents on every side — so the tab thumb's shadow, the selected
          item's 1px ring, the profile's hover pill (which outsets 6px) and
          focus rings all landed outside it. Padding moves the clip edge out to
          the panel's border; the matching negative margin borrows that space
          back from the rail's own padding, leaving every child exactly where
          it was. */}
      <NavPickContext value={{
        resolveHref,
        onItemSelect,
        onSubItemSelect: onSubItemSelect ?? onItemSelect,
        expand: onItemSelect ? () => setCollapsed(false) : undefined,
      }}>
      {menuOnly ? (
        <div className="flex min-h-0 flex-1 flex-col p-1.5">
          {menuHeader}
          <SidebarScroll {...scroll}>{navigation}</SidebarScroll>
        </div>
      ) : (
      <SidebarScroll {...scroll} pinHeader={pinHeader}>
        {/* The tab row, at the very top and as wide as the panel's inset allows. */}
        {tabs && <NavTabList folded={collapsed} />}

        {/* Everything else sits 6px further in. The 6px on top and the 6px
            under the tab row make its 12px to the profile row; with no tab
            row (or the rail's folded one) the same 6px puts the profile row
            12px from the panel's edge. */}
        <div className={cx("flex w-full flex-col px-1.5 pt-1.5", pinHeader && "min-h-0")}>
          {/* The open tab's menu (the user's, the team's or none) and the
              collapse control. Nothing here changes size with the tab: on a
              switch the menus and the search only fade, and a tab with no
              header shows its rows over this space (`bareLift`). */}
          <div
            className={cx(
              "flex w-full shrink-0 transition-[gap] duration-300 ease-in-out",
              collapsed
                ? "flex-col-reverse items-start justify-center gap-2.5"
                : cx("flex-row items-center justify-between", mobile && flat ? "h-9" : "h-8"),
            )}
          >
            {/* The clip is here to hide the label as `max-width` animates shut,
                but it also cropped the trigger's hover pill down to four corner
                arcs. Same trick as the scroller: pad the clip box out by the
                pill's 8px reach and pull it back with a negative margin, so the
                widths below are 16px larger than the footprint they produce. */}
            <div
              className={cx(
                "-m-2 min-w-0 overflow-hidden p-2 transition-[max-width,opacity,transform] duration-300 ease-in-out",
                mobile && flat && searchActive
                  ? "max-w-0 scale-95 opacity-0"
                  : "max-w-[206px] scale-100 opacity-100",
                // With no menu to show, the rail has no room to hold the empty
                // slot open. Expanded it keeps its place, but lets the pointer
                // through to the first row, which shares this line: the scale
                // above makes this box paint over the rows.
                bare && (collapsed ? "hidden" : "pointer-events-none"),
              )}
            >
              {/* Both menus share one cell and cross-fade on a tab switch. */}
              <div className="grid">
                {showsUser && (
                  <div
                    inert={header !== "user" || undefined}
                    className={cx(
                      "col-start-1 row-start-1 flex min-w-0 items-center transition-opacity duration-200 ease-out motion-reduce:transition-none",
                      header !== "user" && "pointer-events-none opacity-0",
                    )}
                  >
                    <DashboardUserMenu
                      collapsed={collapsed}
                      suppressHover={suppressUserHover}
                      onHoverSuppressionEnd={() => setSuppressUserHover(false)}
                      avatarClassName={
                        flat
                          ? "bg-background-tertiary-default dark:bg-background-secondary-default"
                          : undefined
                      }
                    />
                  </div>
                )}
                {showsTeam && (
                  <div
                    inert={header !== "team" || undefined}
                    className={cx(
                      "col-start-1 row-start-1 flex min-w-0 items-center transition-opacity duration-200 ease-out motion-reduce:transition-none",
                      header !== "team" && "pointer-events-none opacity-0",
                    )}
                  >
                    <DashboardTeamMenu
                      variant="row"
                      collapsed={collapsed}
                      suppressHover={suppressUserHover}
                      onHoverSuppressionEnd={() => setSuppressUserHover(false)}
                      showThemeToggle={showThemeToggle}
                      links={teamMenuLinks}
                      selected={teamMenuSelected}
                    />
                  </div>
                )}
              </div>
            </div>
            {mobile && flat ? (
              <div
                ref={searchFieldRef}
                data-slot="sidebar-search"
                inert={!hasSearch || undefined}
                className={cx(
                  "flex h-9 items-center overflow-hidden rounded-full bg-background-tertiary-default transition-[width,box-shadow,opacity] duration-300 ease-in-out",
                  searchActive
                    ? "w-full gap-2 pe-2.5 ps-2 ring-2 ring-inset ring-border-button-active"
                    : "w-9 gap-0 px-2",
                  !hasSearch && "pointer-events-none opacity-0",
                )}
              >
                <button
                  ref={searchTriggerRef}
                  type="button"
                  aria-label="Search"
                  onClick={activateSearch}
                  className="flex size-5 shrink-0 cursor-pointer items-center justify-center text-foreground-icon-secondary"
                >
                  <RiSearchLine className="size-5" aria-hidden />
                </button>
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="Filter template navigation"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      deactivateSearch(true);
                    }
                  }}
                  placeholder="Search..."
                  tabIndex={searchActive ? 0 : -1}
                  className={cx(
                    "min-w-0 bg-transparent text-body-medium tracking-[-0.015em] text-text-primary outline-none placeholder:text-text-tertiary",
                    "transition-[width,opacity] duration-200 ease-in-out",
                    searchActive
                      ? "w-full flex-1 opacity-100 delay-100"
                      : "pointer-events-none w-0 flex-none opacity-0 delay-0",
                  )}
                />
                <CloseButton
                  size="2xs"
                  aria-label="Clear navigation search"
                  onClick={() => deactivateSearch(true)}
                  className={cx(
                    "shrink-0 bg-background-tertiary-hover transition-opacity duration-150",
                    searchActive ? "opacity-100 delay-150" : "pointer-events-none opacity-0 delay-0",
                  )}
                />
              </div>
            ) : mobile ? (
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={onClose}
                className="relative z-10 cursor-pointer text-foreground-icon-secondary"
              >
                <RiCloseLine className="size-5" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                onClick={() => {
                  const isExpanding = collapsedState;
                  if (!isExpanding) deactivateSearch(false);
                  setCollapsed(!collapsedState);
                  setSuppressUserHover(isExpanding);
                }}
                className={cx(
                  // Above the nav, whose first row shares this line when the tab has no menu.
                  "relative z-10 cursor-pointer text-foreground-icon-tertiary transition-transform duration-300 ease-in-out",
                  collapsed && "flex w-9 items-center justify-center",
                )}
              >
                <CollapseGlyph
                  className={cx("size-5 transition-transform duration-300 ease-in-out", collapsed ? "rtl:-scale-x-100" : "-scale-x-100 rtl:scale-x-100")}
                />
              </button>
            )}
          </div>

          <div className={cx("flex w-full flex-col", pinHeader && "min-h-0")}>
            {/* Quick search, 12px under the top row. On a tab that has no
                search it fades and keeps its place, under that tab's rows;
                the rail, which cannot switch tabs, drops it. */}
            {!flat && (
            <div
              inert={!hasSearch || undefined}
              className={cx(
                "pt-3 transition-opacity duration-200 ease-out motion-reduce:transition-none",
                !hasSearch && (collapsed ? "hidden" : "pointer-events-none opacity-0"),
              )}
            >
            {searchActive && !collapsed ? (
              <div
                ref={searchFieldRef}
                data-slot="sidebar-search"
                className="flex w-full items-center gap-2 rounded-full bg-background-tertiary-default py-2 pe-2.5 ps-2 ring-2 ring-inset ring-border-button-active transition-[background-color,box-shadow] duration-[var(--input-transition-ms)] ease"
              >
                <RiSearchLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="Filter template navigation"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      deactivateSearch(true);
                    }
                  }}
                  placeholder="Search navigation…"
                  className="min-w-0 flex-1 bg-transparent text-body-medium text-text-primary outline-none placeholder:text-text-tertiary"
                />
                <CloseButton
                  size="2xs"
                  aria-label="Clear navigation search"
                  onClick={() => deactivateSearch(true)}
                  className="bg-background-tertiary-hover"
                />
              </div>
            ) : (
              <button
                ref={searchTriggerRef}
                data-slot="sidebar-search"
                type="button"
                aria-label="Quick Search"
                title={collapsed ? "Quick Search" : undefined}
                onClick={activateSearch}
                className={cx(
                  "flex cursor-pointer items-center gap-2 p-2 hover:bg-background-tertiary-hover/55",
                  "transition-[width,border-radius,background-color] duration-300 ease-in-out",
                  collapsed
                    ? "w-9 rounded-full bg-background-tertiary-default"
                    : "w-full rounded-full bg-background-tertiary-default",
                )}
              >
                <span className={cx("flex min-w-0 items-center gap-2", !collapsed && "flex-1")}>
                  <RiSearchLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
                  <Collapsible collapsed={collapsed}>
                    <span className="text-body-medium whitespace-nowrap text-text-secondary">
                      Quick Search
                    </span>
                  </Collapsible>
                </span>
                <Collapsible collapsed={collapsed}>
                  {searchShortcut && <Kbd>⌘L</Kbd>}
                </Collapsible>
              </button>
            )}
            </div>
            )}

            {/* Primary nav: rows as wide as the content, 236px in the panel,
                12px under what is over them. */}
            {pinHeader ? <SidebarScroll {...scroll}>{navigation}</SidebarScroll> : navigation}
          </div>
        </div>
      </SidebarScroll>
      )}
      </NavPickContext>

      {!menuOnly && <>
      {/* Inset 6px like the content above it: 236px rows and team card. The
          block is the card's height on every tab, so nothing above it moves.
          A tab that shows the team at the top swaps to a second copy of
          Support and Settings resting at the bottom, and the two cross-fade
          in place like the tabs' rows do. */}
      <div className="grid w-full shrink-0 p-1.5">
        <div
          inert={teamOnTop || undefined}
          className={cx(
            "col-start-1 row-start-1 flex w-full flex-col transition-opacity ease-out motion-reduce:transition-none",
            teamOnTop ? "pointer-events-none opacity-0 duration-150" : "opacity-100 delay-100 duration-300",
          )}
        >
          {secondaryNav}
          {/* Team card → opens the profile menu next to the sidebar */}
          <div className="pt-3">
            <DashboardTeamMenu
              collapsed={collapsed}
              className={flat ? "!bg-background-secondary-default" : undefined}
              // The theme control lives in this menu, as its Appearance row: in
              // the sidebar it cost a row of its own above Support.
              showThemeToggle={showThemeToggle}
              links={teamMenuLinks}
              selected={teamMenuSelected}
            />
          </div>
        </div>
        {showsTeam && (
          <div
            inert={!teamOnTop || undefined}
            className={cx(
              "col-start-1 row-start-1 flex w-full flex-col justify-end transition-opacity ease-out motion-reduce:transition-none",
              teamOnTop ? "opacity-100 delay-100 duration-300" : "pointer-events-none opacity-0 duration-150",
            )}
          >
            {secondaryNav}
          </div>
        )}
      </div>

      {!onSettingsSelect && SettingsModal && settingsOpen && <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        planArtSrc="/templates/settings-plan-art.webp"
        // With team routes wired, the modal's Billing page links to the same
        // Billing route as the team menu; without them the link is left out.
        billingHref={teamMenuLinks?.Billing}
      />}
      </>}
    </aside>
  ));
}
