import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

// Use on the local Sidebar documentation page in a dedicated ego-lite task space.
export async function verifyNavigation(page) {
  const snapshot = () => page.snapshot({ scope: "full_page" });
  async function click(selector) {
    await snapshot();
    await page.click(selector, { timeout: 5000 });
  }
  const radio = label => click('role:radio[name="' + label + '"]');
  const button = label => click('css:button[aria-label="' + label + '"]');
  const workspace = '[data-slot=navigation-layout]';
  const panelButton = label => click('css:' + workspace + ' button[aria-label="' + label + '"]');
  const railWidth = width => page.waitForFunction(w =>
    document.querySelector("[data-slot=navigation-layout] [data-slot=sidebar]")?.offsetWidth === w, width, { timeout: 5000 });
  const search = async query => {
    await panelButton("Quick Search");
    await snapshot();
    await page.fill("css:" + workspace + " input[type=search]", query);
  };
  const mode = async expected => page.waitForFunction(value =>
    document.querySelector("[data-slot=navigation-layout]")?.dataset.mode === value, expected, { timeout: 5000 });
  const selected = label => page.waitForFunction(name =>
    document.querySelector("[data-slot=navigation-layout] h3")?.textContent === name, label, { timeout: 5000 });
  const routes = { Left: "vertical", Top: "horizontal", Mixed: "mixed", Double: "double", Grouped: "grouped" };
  const viewport = width => page.cdp("Emulation.setDeviceMetricsOverride", {
    width, height: 900, deviceScaleFactor: 1, mobile: false,
  });
  const initial = await page.evaluate(() => ["Design style", "Appearance"].map(label =>
    document.querySelector('[aria-label="' + label + '"] [data-selected]')?.textContent.trim()));
  const result = { desktop: 0, mobile: 0 };
  try {
    await viewport(1440);
    await button("Reset preview");
    await mode("vertical");
    await radio("Active");
    await page.keyboard.press("Control+l");
    await page.waitForFunction(() => document.activeElement.matches('input[type=search]') &&
      document.activeElement.getAttribute("aria-label") === "Search navigation", undefined, { timeout: 5000 });
    await page.keyboard.press("Escape");
    await search("  tEAm ");
    await page.waitForFunction(() => {
      const links = document.querySelectorAll("[data-slot=navigation-layout] aside nav a:not([inert] *)");
      return [...links].some(a => a.getAttribute("aria-label") === "Invitations" && a.getClientRects().length);
    }, undefined, { timeout: 5000 });
    await snapshot();
    await page.fill("css:" + workspace + " input[type=search]", "invit");
    await click('role:link[name="Invitations"]');
    await selected("Invitations");
    assert.equal(await page.evaluate(() => document.querySelector(
      "[data-slot=navigation-layout] [role=tab][aria-selected=true]")?.textContent.trim()), "Team");
    await panelButton("Collapse sidebar");
    await railWidth(60);
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=app-shell]>aside")?.offsetWidth), 260);
    await panelButton("Expand sidebar");
    await railWidth(260);
    await search("arch");
    await click('role:link[name="Archive"]');
    await selected("Archive");
    await page.waitForSelector('css:' + workspace + ' [role=tabpanel]:not([inert]) [aria-label="Team conversations"][aria-expanded=true]');
    await radio("Top");
    await snapshot();
    await page.focus('css:' + workspace + ' button[aria-label="Chat"]');
    await page.keyboard.press("Enter");
    await page.waitForSelector('css:[role=dialog][aria-label="Chat"]');
    await page.keyboard.press("Escape");
    await page.waitForSelector('css:[role=dialog][aria-label="Chat"]', { state: "hidden" });
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Chat");
    for (const layout of ["Mixed", "Double"]) {
      await radio(layout);
      await panelButton("Home");
      await selected("Projects");
      await panelButton("Chat");
      await selected("Inbox");
    }
    await radio("Top");
    await panelButton("Chat");
    await click('css:[role=dialog] button[aria-label="Team conversations"]');
    await click('role:link[name="Archive"]');
    await selected("Archive");
    await page.waitForSelector("css:[role=dialog]", { state: "hidden" });
    await radio("Grouped");
    await search("recents");
    await page.waitForSelector('css:' + workspace + ' button[aria-label="Team conversations"][aria-expanded=true]');
    await page.keyboard.press("Escape");
    await panelButton("Team conversations");
    await panelButton("Collapse sidebar");
    await railWidth(60);
    await panelButton("Team conversations");
    await railWidth(260);
    assert.equal(await page.evaluate(() => document.querySelector(
      '[data-slot=navigation-layout] [aria-label="Team conversations"]').getAttribute("aria-expanded")), "true");
    for (const style of ["FanoQuench UI", "Ant", "Semi"]) {
      await radio(style);
      for (const theme of ["Light", "Dark"]) {
        await radio(theme);
        await page.waitForFunction(([preset, dark]) => document.documentElement.dataset.fanoquenchUiPreset === preset &&
          document.documentElement.classList.contains("dark") === dark, [style.toLowerCase().replace(" ", "-"), theme === "Dark"]);
        for (const [name, layout] of Object.entries(routes)) {
          await radio(name);
          await mode(layout);
          const state = await page.evaluate(() => {
            const frame = document.querySelector("[data-slot=navigation-layout]");
            return {
              page: frame.querySelector("h3")?.textContent,
              count: frame.querySelectorAll("section li").length,
              sidebar: !!frame.querySelector('aside[data-slot=sidebar][aria-label="Workspace navigation"]'),
              primary: !!frame.querySelector('nav[aria-label="Workspace navigation"]'),
              tabs: !!frame.querySelector('[role=tablist][aria-label="Sections"]'),
              grouped: !!frame.querySelector('[role=group] [aria-label="Projects"]'),
              fits: frame.scrollWidth <= frame.clientWidth + 1,
            };
          });
          assert.deepEqual(state, { page: "Archive", count: 2, sidebar: layout !== "horizontal",
            primary: ["horizontal", "double", "mixed"].includes(layout), tabs: layout === "vertical",
            grouped: layout === "grouped", fits: true }, style + " " + theme + " " + name);
          if (layout === "grouped") {
            assert.ok(await page.evaluate(() => {
              const item = document.querySelector('[data-slot=navigation-layout] aside [aria-current=page]');
              const box = item.closest(".overflow-y-auto").getBoundingClientRect();
              const rect = item.getBoundingClientRect();
              return !item.closest("[inert]") && rect.top >= box.top && rect.bottom <= box.bottom;
            }), "The selected conversation is in view");
          }
          result.desktop++;
        }
      }
      await viewport(375);
      await mode("drawer");
      for (const name of Object.keys(routes)) {
        await radio(name);
        await button("Open Workspace navigation");
        await page.waitForSelector("css:[role=dialog] aside[data-slot=sidebar]");
        // The drawer mounts offscreen. Wait for its controls to finish sliding into position.
        await settle(page);
        assert.ok(await page.evaluate(() => window.innerWidth === 375 &&
          document.querySelector('[role=dialog] aside [aria-current=page]')?.textContent.trim() === "Archive" &&
          !!document.querySelector('[role=dialog] button[aria-label="Close sidebar"]') &&
          document.querySelector("[data-slot=catalog-stage]").scrollWidth <= document.querySelector("[data-slot=catalog-stage]").clientWidth + 1));
        if (name === "Left") await button("Close sidebar");
        else await page.keyboard.press("Escape");
        await page.waitForSelector("css:[role=dialog]", { state: "hidden" });
        result.mobile++;
      }
      await button("Open Workspace navigation");
      await page.waitForSelector("css:[role=dialog] aside[data-slot=sidebar]");
      await settle(page);
      await click('css:[role=dialog] [aria-label="Inbox"]');
      await selected("Inbox");
      await page.waitForSelector("css:[role=dialog]", { state: "hidden" });
      await viewport(1440);
      await mode("grouped");
      await panelButton("Team conversations");
      await click('role:link[name="Archive"]');
      await selected("Archive");
      console.log(style, result);
    }
    assert.equal(await page.evaluate(() => location.pathname), "/components/sidebar");
    return result;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    for (const name of initial.filter(Boolean)) await radio(name);
  }
}
