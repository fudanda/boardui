import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

// Run on an isolated local /settings/people page. Restore the exact preference on exit.
export async function verifyTeamLayouts(p) {
  const key = "fanoquench-ui:appearance:v1";
  const original = await p.evaluate(k => localStorage.getItem(k), key);
  const report = [];
  try {
    for (const preset of presetIds) {
      for (const mode of ["light", "dark"]) {
        const density = mode === "light" ? "comfortable" : "compact";
        const fontSize = mode === "light" ? "default" : "large";
        await p.evaluate(([k, data]) => localStorage.setItem(k, JSON.stringify(data)),
          [key, { preset, mode, density, fontSize, accent: { kind: "default" }, motion: "reduced" }]);
        await p.reload();
        await p.waitForFunction(([style, dark, spacing, size]) =>
          document.documentElement.dataset.fanoquenchUiPreset === style &&
          document.documentElement.dataset.density === spacing &&
          document.documentElement.dataset.fontSize === size &&
          document.documentElement.classList.contains("dark") === dark &&
          document.querySelectorAll("tbody tr").length === 10, [preset, mode === "dark", density, fontSize]);
        await p.evaluate(async () => { await document.fonts.ready; });
        for (const width of [1366, 1180, 1024, 900, 768, 480, 390, 320]) {
          await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 880, deviceScaleFactor: 1, mobile: false });
          await settle(p);
          const overflows = await p.evaluate(() => {
            const selectors = "main, main header, [data-slot=shell-content], [data-slot=data-table], .fanoquench-ui-table-scroller, main [data-slot=segmented-control], main [data-slot=stat-card]";
            return [...document.querySelectorAll(selectors)].filter(el =>
              el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1
            ).map(el => [el.dataset.slot || el.tagName, el.clientWidth, el.scrollWidth]);
          });
          assert.deepEqual(overflows, [], JSON.stringify({ preset, mode, width, overflows }));
          report.push([preset, mode, density, width]);
        }
        const snap = await p.snapshot();
        assert.match(snap, /Invite members/);
        await p.click('role:button[name="Invite members"]');
        await p.waitForSelector('[role=dialog] form input');
        await settle(p);
        assert.ok(await p.evaluate(() => {
          const panel = document.querySelector('[role=dialog]');
          return panel.contains(document.activeElement) && panel.scrollWidth <= panel.clientWidth + 1 &&
            panel.getBoundingClientRect().right <= innerWidth + 1;
        }), preset + " " + mode + " invite");
        await p.keyboard.press("Escape");
        await settle(p);
      }
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, value]) => value === null ? localStorage.removeItem(k) : localStorage.setItem(k, value), [key, original]);
    await p.reload();
  }
  return report;
}
