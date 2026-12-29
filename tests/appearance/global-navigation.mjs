import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

const layouts = { Left: "vertical", Top: "horizontal", Mixed: "mixed", Double: "double", Grouped: "grouped" };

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
            return {
              style: document.documentElement.dataset.boarduiPreset,
              dark: document.documentElement.classList.contains("dark"),
              header: !!frame.querySelector("[data-slot=navigation-header]"),
              primary: !!frame.querySelector('nav[aria-label="Main navigation"]'),
              sidebar: !!panel, tabs: !!panel?.querySelector("[role=tablist]"),
              selected: panel?.querySelector('[aria-current=page]')?.getAttribute("href") ?? null,
              grouped: !!panel?.querySelector('[role=group] a[href="/dashboard"]'),
              fits: frame.scrollWidth <= frame.clientWidth + 1 && main.getBoundingClientRect().right <= window.innerWidth,
              dialog: !!document.querySelector("[data-slot=settings-appearance]"),
            };
          });
          assert.deepEqual(info, {
            style: preset.toLowerCase(), dark: theme === "Dark", header: ["horizontal", "mixed"].includes(mode),
            primary: ["horizontal", "mixed", "double"].includes(mode), sidebar: name !== "Top", tabs: name === "Left",
            selected: name === "Top" ? null : "/dashboard", grouped: name === "Grouped", fits: true, dialog: true,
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
            !!drawer?.querySelector("[role=tablist]"), drawer?.querySelector('[aria-current=page]')?.getAttribute("href"),
            [picker, ...picker.querySelectorAll("button")].every(item => item.scrollWidth <= item.clientWidth + 1)];
        });
        assert.deepEqual(mobile, [layout, name !== "Grouped", "/dashboard", true], preset + " " + name + " drawer");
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

// Crawl only the local routes exposed by the real tabs. No forms or chat prompts are submitted.
export async function verifyStarterRoutes(page, origin) {
  await page.goto(origin + "/dashboard");
  await settle(page);
  const routes = await page.evaluate(() => [...new Set(
    [...document.querySelectorAll('aside[aria-label="Workspace sidebar"] a[href^="/"]')].map(a => a.getAttribute("href")),
  )]);
  assert.equal(routes.length, 24, "Start on a desktop with Left selected");
  const auth = ["/login", "/signup"];
  for (const route of routes) {
    assert.equal(new URL(route, origin).origin, origin);
    await page.goto(origin + route);
    await page.snapshot();
    await settle(page);
    const current = await page.evaluate(() => {
      const frame = document.querySelector("[data-navigation-mode]");
      const row = frame?.querySelector(':scope > aside a[aria-current=page]:not([inert] *)');
      return [location.pathname, frame?.dataset.navigationMode ?? null, row?.getAttribute("href") ?? null,
        document.documentElement.scrollWidth <= window.innerWidth + 1, !!document.title && !document.title.includes("404")];
    });
    assert.deepEqual(current, auth.includes(route) ? [route, null, null, true, true] : [route, "vertical", route, true, true], route);
  }
  return routes.length;
}
