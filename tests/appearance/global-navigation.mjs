import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

const layouts = { Left: "vertical", Top: "horizontal", Mixed: "mixed", Double: "double", Grouped: "grouped" };

const modules = ["Dashboard", "Applications", "AI Center", "Enterprise management", "Team", "Components", "Pages"];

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
    await click('css:[data-slot=navigation-header] button[aria-label="Preferences"]');
    await page.waitForSelector('css:[aria-label="Global navigation layout"]');
    await settle(page);
  }
  async function close() {
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-slot=drawer-panel]") &&
      document.activeElement?.getAttribute("aria-label") === "Preferences", undefined, { timeout: 4000 });
  }
  const report = { desktop: 0, drawer: 0 };
  await viewport(1440);
  await page.goto(origin + "/dashboard");
  await settle(page);
  await settings();
  const initial = await page.evaluate(() => ["Design style", "Global navigation layout", "Theme"].map(name =>
    document.querySelector('[data-slot=settings-appearance] [aria-label="' + name + '"] [data-selected]')?.closest("label,button")?.textContent.trim()));
  assert.ok(initial.every(Boolean));
  try {
    for (const preset of ["FanoQuench UI", "Ant", "Semi"]) {
      await radio(preset);
      for (const theme of ["Light", "Dark"]) {
        await click("text=" + theme);
        await settle(page);
        for (const [name, mode] of Object.entries(layouts)) {
          await radio(name);
          await page.waitForFunction(layout => document.querySelector("[data-navigation-mode]")?.dataset.navigationMode === layout, mode);
          await settle(page);
          const info = await page.evaluate(() => {
            const frame = document.querySelector("[data-slot=app-shell]");
            const panel = frame.querySelector(":scope > aside");
            const main = frame.querySelector("main");
            const primary = frame.querySelector('nav[aria-label="Main navigation"]');
            const names = primary?.querySelectorAll(":scope > a, :scope > button") ??
              panel.querySelectorAll("button[data-section], [role=group] > p");
            return {
              style: document.documentElement.dataset.fanoquenchUiPreset,
              dark: document.documentElement.classList.contains("dark"),
              header: ["Preferences", "Notifications", "Quick Search", "Account menu"].every(label =>
                !!frame.querySelector('[data-slot=navigation-header] button[aria-label="' + label + '"]')),
              breadcrumb: [...frame.querySelectorAll("[data-slot=breadcrumb] li")].map(el => el.textContent.trim()),
              legacy: !!panel?.querySelector('[aria-label="Settings"], [aria-label="Quick Search"], [data-slot=sidebar-search]'),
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
            style: preset.toLowerCase().replace(" ", "-"), dark: theme === "Dark", header: true, legacy: false,
            breadcrumb: ["Dashboard", "Overview"],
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
      for (const [name, layout] of Object.entries(layouts)) {
        await settings();
        await radio(name);
        await settle(page);
        assert.ok(await page.evaluate(() => {
          const picker = document.querySelector('[aria-label="Global navigation layout"]');
          return [document.querySelector("[data-slot=modal-body]"), picker, ...picker.querySelectorAll("button")]
            .every(item => item.scrollWidth <= item.clientWidth + 1);
        }), preset + " " + name + " preference overflow");
        await close();
        await click('css:button[aria-label="Open navigation"]');
        await page.waitForSelector('css:[role=dialog][aria-label=Navigation] aside');
        await settle(page);
        const mobile = await page.evaluate(() => {
          const drawer = document.querySelector('[role=dialog][aria-label=Navigation]');
          const header = document.querySelector("[data-slot=navigation-header]");
          return [document.querySelector("[data-navigation-mode=drawer]")?.dataset.navigationLayout,
            !!drawer?.querySelector("[role=tablist]"), drawer?.querySelectorAll("[data-section]").length,
            drawer?.querySelector('[aria-current=page]:not([inert] *)')?.getAttribute("href"),
            [drawer, header].every(item => item.scrollWidth <= item.clientWidth + 1)];
        });
        assert.deepEqual(mobile, [layout, false, name === "Grouped" ? 0 : modules.length, "/dashboard", true], preset + " " + name + " drawer");
        if (name === "Grouped") {
          const result = await page.evaluate(async () => {
            const panel = document.querySelector('[role=dialog][aria-label=Navigation] aside');
            const scroller = panel.querySelector("nav").closest(".overflow-y-auto");
            const overlay = scroller.nextElementSibling;
            const header = panel.querySelector('[aria-label="FanoQuench UI"]');
            const headerY = header.getBoundingClientRect().top;
            const frames = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
            const read = () => [...overlay.children].map(el => Number(el.style.opacity));
            scroller.scrollTop = 0;
            await frames();
            const start = read();
            scroller.scrollTop = 48;
            await frames();
            const scrolled = read();
            const aligned = Math.abs(scroller.getBoundingClientRect().top - overlay.getBoundingClientRect().top) < 1;
            const fixed = header.getBoundingClientRect().top === headerY;
            scroller.scrollTop = 0;
            await frames();
            return [start, scrolled, read(), aligned, fixed];
          });
          assert.deepEqual(result, [[0,0,0], [1,1,1], [0,0,0], true, true], preset + " sidebar fade");
        }
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector("[data-slot=drawer-panel]") &&
          document.activeElement?.getAttribute("aria-label") === "Open navigation", undefined, { timeout: 4000 });
        report.drawer++;
      }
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
  await page.snapshot();
  await page.click('button[aria-label="Account menu"]');
  await page.waitForSelector('[role=dialog][aria-label="Personal center"] a');
  routes.push(...await page.evaluate(() => [...document.querySelectorAll('[role=dialog][aria-label="Personal center"] a')]
    .map(link => [link.getAttribute("href"), "personal"])));
  const expected = {
    dashboards: ["/dashboard", "/marketing", "/hr", "/finance"],
    applications: ["/project-board", "/calendar", "/settings/support"],
    "ai-center": ["/", "/ai-workbench", "/ai-chat", "/multi-agent", "/ai-profile", "/image-studio"],
    enterprise: ["/enterprise/sessions", "/enterprise/dictionaries", "/enterprise/users", "/enterprise/departments", "/enterprise/menus", "/enterprise/roles", "/enterprise/companies", "/enterprise/plugins", "/enterprise/extensions", "/enterprise/workspace", "/enterprise/security", "/enterprise/configuration", "/enterprise/files", "/enterprise/analytics"],
    team: ["/settings/people", "/settings", "/settings/company", "/settings/integrations"],
    resources: ["/components", "/charts"],
    pages: ["/medical-profile", "/login", "/signup"],
    personal: ["/settings/account", "/settings/account/security", "/settings/account/password", "/settings/notifications"],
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
    if (route === "/enterprise/workspace") {
      await page.waitForSelector('[data-slot="workspace-content"]');
      assert.equal(await page.evaluate(() => location.pathname), route);
      continue;
    }
    const current = await page.evaluate(() => {
      const frame = document.querySelector("[data-navigation-mode]");
      const row = frame?.querySelector(':scope > aside a[aria-current=page]:not([inert] *), main [aria-label="Personal center"] a[aria-current=page]');
      return [location.pathname, frame?.dataset.activeModule ?? null,
        frame?.querySelector("aside button[data-section][aria-expanded=true]")?.dataset.section ?? null,
        frame?.dataset.navigationMode ?? null, row?.getAttribute("href") ?? null,
        document.documentElement.scrollWidth <= window.innerWidth + 1, !!document.title && !document.title.includes("404")];
    });
    assert.deepEqual(current, auth.includes(route) ? [route, null, null, null, null, true, true] :
      [route, moduleKey, moduleKey === "personal" ? null : moduleKey, "vertical", route, true, true], route);
  }
  return routes.length;
}

// Use a fresh preview with default preferences. Never submit a real password, code or login.
export async function verifyAdminShell(page, origin) {
  const click = async selector => {
    await page.snapshot({ scope: "full_page" });
    await page.click(selector, { timeout: 4500 });
    await settle(page);
  };
  const button = name => click(name === "Account menu"
    ? '[data-slot=app-shell] > header button[aria-label="Account menu"]'
    : 'role:button[name="' + name + '"]');
  const trail = async (...expected) => {
    await page.waitForFunction(names => {
      const items = document.querySelectorAll('[data-slot=app-shell] > [data-slot=navigation-header] [data-slot=breadcrumb] li');
      return items.length === names.length && names.every((value, i) => items[i].textContent.trim() === value);
    }, expected, { timeout: 5500 });
  };
  const prefs = async () => {
    await button("Preferences");
    await page.waitForSelector("[data-slot=settings-appearance]");
  };
  await page.goto(origin + "/dashboard");
  await settle(page);
  await trail("Dashboard", "Overview");
  await button("Collapse sidebar");
  await page.waitForFunction(() => document.querySelector("aside").offsetWidth === 60);
  await prefs();
  for (const name of ["Breadcrumbs", "Theme shortcut", "Notification bell"]) {
    await page.snapshot({ scope: "full_page" });
    await page.focus('input[aria-label="' + name + '"]');
    await page.keyboard.press("Space");
  }
  await button("Done");
  await page.reload();
  await settle(page);
  await page.waitForFunction(() => document.querySelector("aside").offsetWidth === 60);
  assert.equal(await page.evaluate(() => document.querySelectorAll(
    'header [data-slot=breadcrumb], header button[aria-label="Use dark mode"], header button[aria-label=Notifications]').length), 0);
  await prefs();
  await button("Reset appearance");
  await button("Done");
  await trail("Dashboard", "Overview");
  await button("Use dark mode");
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await button("Use light mode");
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await button("Notifications");
  await button("View tickets");
  await trail("Applications", "Support");
  await button("Notifications");
  await page.waitForSelector("text=2 unread");
  await button("Mark all read");
  await page.keyboard.press("Escape");
  await settle(page);
  assert.equal(await page.evaluate(() => document.querySelector("[data-slot=navigation-header] [data-slot=counter]")), null);
  await page.keyboard.press("Control+k");
  await page.waitForSelector('[role=dialog] input[type=search]');
  await page.snapshot({ scope: "full_page" });
  await page.fill('[role=dialog] input[type=search]', "security");
  await click('[role=dialog] a[href="/settings/account/security"]');
  await trail("Personal center", "Account security");
  await button("Account menu");
  await click('[role=dialog] a[href="/settings/account/password"]');
  await trail("Personal center", "Change password");
  await button("Change password");
  await button("Cancel");
  await click('[data-slot=breadcrumb] a[href="/settings/account"]');
  await trail("Personal center", "Profile");
  await page.goto(origin + "/components/sidebar");
  await trail("Components", "Components and Blocks", "Sidebar");
  await click('[data-slot=breadcrumb] a[href="/components"]');
  await trail("Components", "Components and Blocks");
  await button("Account menu");
  await button("Sign out");
  await button("Cancel");
  await button("Account menu");
  await button("Sign out");
  await button("Sign out");
  await page.waitForURL(origin + "/login");
  return "header, preferences, notifications, search, personal routes, catalog trail and demo sign-out";
}
