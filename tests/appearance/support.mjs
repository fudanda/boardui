import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

// Use a fresh local /settings/support tab. Restore the original preference on exit.
export async function verifySupportLayouts(p) {
  const key = "fanoquench-ui:appearance:v1";
  const original = await p.evaluate(k => localStorage.getItem(k), key);
  const report = [];
  try {
    for (const preset of presetIds) {
      for (const mode of ["light", "dark"]) {
        const density = mode === "light" ? "comfortable" : "compact";
        const fontSize = mode === "light" ? "default" : "large";
        const data = { preset, mode, density, fontSize, accent: { kind: "default" }, motion: "reduced" };
        await p.evaluate(([k, value]) => localStorage.setItem(k, JSON.stringify(value)), [key, data]);
        await p.reload();
        await p.waitForFunction(value => {
          const root = document.documentElement;
          return root.dataset.fanoquenchUiPreset === value.preset && root.dataset.density === value.density &&
            root.dataset.fontSize === value.fontSize && root.classList.contains("dark") === (value.mode === "dark")
            && document.querySelectorAll("tbody tr").length === 7;
        }, data);
        await p.evaluate(async () => { await document.fonts.ready; });
        for (const width of [1366, 1180, 1024, 900, 768, 480, 390, 320]) {
          await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: false });
          await settle(p);
          const overflow = await p.evaluate(() => {
            const selectors = "main, main header, main section, [data-slot=shell-content], .fanoquench-ui-table-scroller, tbody td, [role=search]";
            return [...document.querySelectorAll(selectors)].filter(el =>
              el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1
            ).map(el => [el.dataset.slot || el.tagName, el.clientWidth, el.scrollWidth]);
          });
          assert.deepEqual(overflow, [], JSON.stringify({ preset, mode, width, overflow }));
          if (width >= 1024) {
            assert.ok(await p.evaluate(() => !!document.querySelector('a[aria-label="Support"][aria-current=page]')));
          }
          report.push([preset, mode, width]);
        }
        for (const selector of ['main header button[data-variant=primary]', 'button[aria-label="View SUP-2318"]']) {
          await p.snapshot({ scope: "full_page" });
          await p.click(selector);
          await p.waitForSelector('[role=dialog] textarea');
          await settle(p);
          assert.ok(await p.evaluate(() => {
            const dialog = document.querySelector('[role=dialog]');
            const nodes = [dialog, ...dialog.querySelectorAll('[data-slot=modal-body], [data-slot=modal-footer]')];
            return dialog.contains(document.activeElement) && nodes.every(el =>
              el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1);
          }), preset + " " + mode + " " + selector);
          if (selector.includes("SUP-2318")) {
            await p.snapshot({ scope: "full_page" });
            await p.fill('textarea[placeholder="Write a reply"]', "Test reply");
            await p.snapshot({ scope: "full_page" });
            await p.click('role:button[name="Send reply"]');
            await p.waitForFunction(() => document.activeElement.matches("textarea") &&
              document.activeElement.value === "" &&
              document.querySelector('[aria-label="Conversation"]')?.textContent.includes("Test reply"),
            undefined, { timeout: 3000 });
            await p.snapshot({ scope: "full_page" });
            await p.click('role:button[name="Mark as solved"]');
            await p.waitForFunction(() => document.activeElement.textContent === "Reopen request",
              undefined, { timeout: 3000 });
            await p.snapshot({ scope: "full_page" });
            await p.click('role:button[name="Reopen request"]');
            await p.waitForFunction(() => document.activeElement.matches("textarea"), undefined, { timeout: 3000 });
          }
          await p.keyboard.press("Escape");
          await p.waitForFunction(s => !document.querySelector('[role=dialog]') && document.activeElement.matches(s),
            selector, { timeout: 3000 });
        }
      }
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, value]) => value === null ? localStorage.removeItem(k) : localStorage.setItem(k, value), [key, original]);
    await p.reload();
  }
  return report;
}
