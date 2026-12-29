import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

// Use a fresh local /dashboard tab. Restore the original preference on exit.
export async function verifyHomeDashboard(p) {
  const key = "boardui:appearance:v1";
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
          return root.dataset.boarduiPreset === value.preset && root.dataset.density === value.density &&
            root.dataset.fontSize === value.fontSize && root.classList.contains("dark") === (value.mode === "dark")
            && document.querySelectorAll("[data-earnings-bar]").length === 12 &&
            document.querySelectorAll("tbody tr").length === 8;
        }, data);
        await p.evaluate(async () => { await document.fonts.ready; });
        for (const width of [1366, 1180, 1024, 900, 768, 480, 390, 320]) {
          await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: false });
          await settle(p);
          await p.waitForFunction(() => {
            const chart = document.querySelector('[aria-label="Earnings by period"]');
            const svg = chart.querySelector("svg.recharts-surface");
            return svg && Math.abs(svg.getBoundingClientRect().width - chart.clientWidth) < 2;
          }, undefined, { timeout: 5000 });
          const errors = await p.evaluate(() => {
            const selectors = "main, main header, [data-slot=shell-content], main section, [role=slider], [role=radiogroup], .bui-table-scroller, [data-slot=customer-filters]";
            const bad = [...document.querySelectorAll(selectors)].filter(el =>
              el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1
            ).map(el => [el.dataset.slot || el.tagName, el.clientWidth, el.scrollWidth]);
            const plot = document.querySelector('[aria-label="Earnings by period"]').getBoundingClientRect();
            for (const bar of document.querySelectorAll("[data-earnings-bar]")) {
              const rect = bar.getBoundingClientRect();
              if (rect.width <= 0 || rect.left < plot.left - 1 || rect.right > plot.right + 1) bad.push(["bar", rect.left, rect.right]);
            }
            return bad;
          });
          assert.deepEqual(errors, [], JSON.stringify({ preset, mode, width, errors }));
          report.push([preset, mode, width]);
        }

        const click = async selector => {
          await p.snapshot({ scope: "full_page" });
          await p.click(selector);
          await settle(p);
        };
        for (const [index, bars, count] of [[1, 7, 28], [3, 5, 718], [2, 12, 270]]) {
          await click('[aria-label="Earnings period"] button:nth-of-type(' + index + ')');
          await p.waitForFunction(n => document.querySelectorAll("[data-earnings-bar]").length === n, bars, { timeout: 3000 });
          assert.equal(await p.evaluate(() => document.querySelector("[data-slot=data-table] [role=status]").innerText),
            count + " customers");
          assert.equal(await p.evaluate(n =>
            document.querySelectorAll('main [aria-label$="period"] button:nth-of-type(' + n + ')[aria-checked=true]').length, index), 3);
        }
        await click('role:button[name="Filters"]');
        await p.waitForSelector('[role=dialog] input[aria-label="Search customers"]');
        assert.ok(await p.evaluate(() => [...document.querySelectorAll('[role=dialog], [data-slot=modal-body]')]
          .every(el => el.scrollWidth <= el.clientWidth + 1)));
        await p.keyboard.press("Escape");
        await p.waitForFunction(() => !document.querySelector('[role=dialog]'));
        await click('button[aria-label="Open navigation"]');
        await p.waitForSelector('[role=dialog] button[aria-label="Close sidebar"]');
        await click('role:link[name="Settings"]');
        await click('button[aria-label="Appearance"]');
        await p.waitForSelector("[data-slot=settings-appearance]");
        await p.keyboard.press("Escape");
        await p.waitForFunction(() => !document.querySelector("[data-slot=settings-modal]") &&
          document.activeElement?.getAttribute("aria-label") === "Settings", undefined, { timeout: 3000 });
        await p.keyboard.press("Escape");
        await p.waitForFunction(() => !document.querySelector('[role=dialog]') &&
          document.activeElement?.getAttribute("aria-label") === "Open navigation", undefined, { timeout: 3000 });
        await click('button[aria-label="Jump to customers"]');
        assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Customer results");
      }
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, value]) => value === null ? localStorage.removeItem(k) : localStorage.setItem(k, value), [key, original]);
    await p.reload();
  }
  return report;
}
