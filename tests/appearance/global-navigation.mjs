import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

const layouts = { Left: "vertical", Top: "horizontal", Mixed: "mixed", Double: "double", Grouped: "grouped" };

const modules = ["Dashboard", "Applications", "AI Center", "Team", "Components", "Pages", "System"];

// Run in a dedicated ego-lite preview. All preference changes use the actual controls.
export async function verifyGlobalNavigation(page, origin) {
  const viewport = width => page.cdp("Emulation.setDeviceMetricsOverride", {
    width, height: 900, deviceScaleFactor: 1, mobile: false,
  });
  async function click(selector) {
    await page.snapshot({ scope: "full_page" });
    await page.click(selector, { timeout: 5000 });
  }
  const radio = label => click('role:radio[name="' + label + '"]');
  async function settings() {
    await click('css:[data-slot=navigation-header] button[aria-label="Settings"],aside[aria-label="Workspace sidebar"] a[aria-label="Settings"]:not([inert] *)');
    await page.waitForSelector("css:button[aria-label=Appearance]");
    await settle(page);
    await click("css:button[aria-label=Appearance]");
    await page.waitForSelector('css:[aria-label="Global navigation layout"]');
  }
  async function close() {
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-slot=settings-modal]"));
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Settings");
  }
  const report = { desktop: 0, drawer: 0 };
  await viewport(1440);
  await page.goto(origin + "/dashboard");
  await settle(page);
  await settings();
  const initial = await page.evaluate(() => ["Design style", "Global navigation layout", "Theme"].map(name =>
    document.querySelector('[aria-label="' + name + '"] [data-selected]')?.closest("label,button")?.textContent.trim()));
  assert.ok(initial.every(Boolean));
  try {
    for (const preset of ["BoardUI", "Ant", "Semi"]) {
      await radio(preset);
      for (const theme of ["Light", "Dark"]) {
        await click("text=" + theme);
        await settle(page);
        for (const [name, mode] of Object.entries(layouts)) {
          await radio(name);
          await page.waitForFunction(layout => document.querySelector("[data-navigation-mode]")?.dataset.navigationMode === layout, mode);
          const info = await page.evaluate(() => {
            const frame = document.querySelector("[data-slot=app-shell]");
            const panel = frame.querySelector(":scope > aside");
            const main = frame.querySelector("main");
            const primary = frame.querySelector('nav[aria-label="Main navigation"]');
            const names = primary?.querySelectorAll(":scope > a, :scope > button") ??
              panel.querySelectorAll("button[data-section], [role=group] > p");
            return {
              style: document.documentElement.dataset.boarduiPreset,
              dark: document.documentElement.classList.contains("dark"),
              header: !!frame.querySelector("[data-slot=navigation-header]"),
              primary: !!primary,
              names: [...names].map(el => el.getAttribute("aria-label") ?? el.textContent.trim()),
              active: frame.dataset.activeModule,
              expanded: panel?.querySelector("button[data-section][aria-expanded=true]")?.dataset.section ?? null,
              sidebar: !!panel, tabs: !!panel?.querySelector("[role=tablist]"),
              selected: panel?.querySelector('[aria-current=page]')?.getAttribute("href") ?? null,
              fitsPrimary: !primary || primary.scrollWidth <= primary.clientWidth + 1,
              fits: frame.scrollWidth <= frame.clientWidth + 1 && main.getBoundingClientRect().right <= window.innerWidth,
              dialog: !!document.querySelector("[data-slot=settings-appearance]"),
            };
          });
          assert.deepEqual(info, {
            style: preset.toLowerCase(), dark: theme === "Dark", header: ["horizontal", "mixed"].includes(mode),
            primary: ["horizontal", "mixed", "double"].includes(mode), sidebar: name !== "Top", tabs: false,
            names: modules, active: "dashboards", expanded: name === "Left" ? "dashboards" : null,
            selected: name === "Top" ? null : "/dashboard", fitsPrimary: true, fits: true, dialog: true,
          }, [preset, theme, name].join(" "));
          report.desktop++;
        }
      }
      await close();
      await viewport(320);
      await page.waitForSelector('css:[data-navigation-mode=drawer]');
      await click('css:button[aria-label="Open navigation"]');
      await settings();
      for (const [name, layout] of Object.entries(layouts)) {
        await radio(name);
        await settle(page);
        const mobile = await page.evaluate(() => {
          const drawer = document.querySelector('[role=dialog][aria-label=Navigation]');
          const picker = document.querySelector('[aria-label="Global navigation layout"]');
          return [document.querySelector("[data-navigation-mode=drawer]")?.dataset.navigationLayout,
            !!drawer?.querySelector("[role=tablist]"), drawer?.querySelectorAll("[data-section]").length,
            drawer?.querySelector('[aria-current=page]:not([inert] *)')?.getAttribute("href"),
            [picker, ...picker.querySelectorAll("button")].every(item => item.scrollWidth <= item.clientWidth + 1)];
        });
        assert.deepEqual(mobile, [layout, false, name === "Grouped" ? 0 : modules.length, "/dashboard", true], preset + " " + name + " drawer");
        report.drawer++;
      }
      await close();
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Open navigation");
      await viewport(1440);
      await page.waitForSelector("css:[data-navigation-mode=grouped]");
      await page.reload();
      await page.waitForSelector("css:[data-navigation-mode=grouped]");
      await settings();
      console.log(preset, report);
    }
    return report;
  } finally {
    await viewport(1440);
    await page.goto(origin + "/dashboard");
    await settle(page);
    await settings();
    await radio(initial[0]);
    await radio(initial[1]);
    await click("text=" + initial[2]);
    await settle(page);
    await close();
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

// Crawl only the local routes exposed by the real menu tree. No forms or chat prompts are submitted.
export async function verifyStarterRoutes(page, origin) {
  await page.goto(origin + "/dashboard");
  await settle(page);
  const routes = await page.evaluate(() => [...document.querySelectorAll('aside[aria-label="Workspace sidebar"] button[data-section]')]
    .flatMap(button => [...document.getElementById(button.getAttribute("aria-controls")).querySelectorAll('a[href^="/"]')]
      .map(a => [a.getAttribute("href"), button.dataset.section])));
  const expected = {
    dashboards: ["/dashboard", "/marketing", "/hr", "/finance"],
    applications: ["/project-board", "/calendar", "/settings/support"],
    "ai-center": ["/", "/ai-workbench", "/ai-chat", "/multi-agent", "/ai-profile", "/image-studio"],
    team: ["/settings/people", "/settings", "/settings/company", "/settings/integrations", "/settings/notifications"],
    resources: ["/components", "/charts"],
    pages: ["/medical-profile", "/login", "/signup"],
    system: ["/settings/account"],
  };
  assert.deepEqual(routes, Object.entries(expected).flatMap(([moduleKey, paths]) =>
    paths.map(path => [path, moduleKey])), "Start on a desktop with Left selected");
  const auth = ["/login", "/signup"];
  assert.equal(new Set(routes.map(([route]) => route)).size, routes.length);
  for (const [route, moduleKey] of routes) {
    assert.equal(new URL(route, origin).origin, origin);
    await page.goto(origin + route);
    await page.snapshot();
    await settle(page);
    const current = await page.evaluate(() => {
      const frame = document.querySelector("[data-navigation-mode]");
      const row = frame?.querySelector(':scope > aside a[aria-current=page]:not([inert] *)');
      return [location.pathname, frame?.dataset.activeModule ?? null,
        frame?.querySelector("aside button[data-section][aria-expanded=true]")?.dataset.section ?? null,
        frame?.dataset.navigationMode ?? null, row?.getAttribute("href") ?? null,
        document.documentElement.scrollWidth <= window.innerWidth + 1, !!document.title && !document.title.includes("404")];
    });
    assert.deepEqual(current, auth.includes(route) ? [route, null, null, null, null, true, true] :
      [route, moduleKey, moduleKey, "vertical", route, true, true], route);
  }
  return routes.length;
}
