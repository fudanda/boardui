import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

const paths = ["/charts", "/marketing", "/project-board", "/ai-workbench"];

// Run on a local workspace page. Include only the paths needed for a focused rerun.
export async function verifyWorkspace(p, routes = paths) {
  const key = "fanoquench-ui:appearance:v1";
  const original = await p.evaluate(k => localStorage.getItem(k), key);
  const origin = new URL(await p.url()).origin;
  const report = [];
  const errors = [];
  try {
    for (const preset of presetIds) {
      for (const mode of ["light", "dark"]) {
        const density = mode === "light" ? "comfortable" : "compact";
        const fontSize = mode === "light" ? "default" : "large";
        const data = { preset, mode, density, fontSize, accent: { kind: "default" }, motion: "reduced" };
        await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, data]);
        for (const path of routes) {
          await p.goto(origin + path, { timeout: 45000 });
          await p.waitForFunction(data => {
            const root = document.documentElement;
            return root.dataset.fanoquenchUiPreset === data.preset && root.dataset.density === data.density &&
              root.dataset.fontSize === data.fontSize && root.classList.contains("dark") === (data.mode === "dark") &&
              document.querySelector("main section");
          }, data);
          await p.evaluate(async () => { await document.fonts.ready; });
          for (const width of [1366, 1180, 1024, 900, 768, 480, 390, 320]) {
            await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: false });
            await settle(p);
            if (width === 1366) {
              const nav = await p.evaluate(() => document.querySelector('aside a[aria-current=page]')?.pathname);
              assert.equal(nav, path);
            }
            if (path === "/marketing" || path === "/charts") {
              await p.waitForFunction(() => {
                const plots = [...document.querySelectorAll('main [role=slider]')];
                return plots.length === 3 && plots.every(plot => {
                  const svg = plot.querySelector("svg.recharts-surface");
                  return svg && Math.abs(svg.getBoundingClientRect().width - plot.clientWidth) < 2;
                });
              }, undefined, { timeout: 6000 });
            }
            const bad = await p.evaluate(() => {
              const selectors = 'main, main header, [data-slot=shell-content], main section, main article, [data-slot=stat-card], .fanoquench-ui-table-scroller, main [role=radiogroup], main button, main a';
              return [...document.querySelectorAll(selectors)].filter(el => el.clientWidth &&
                (el.scrollWidth > el.clientWidth + 2 || el.getBoundingClientRect().right > innerWidth + 1 ||
                  el.getBoundingClientRect().left < -1)).map(el => [
                    el.dataset.slot ?? el.tagName, el.innerText.slice(0, 24), el.clientWidth, el.scrollWidth,
                  ]);
            });
            if (bad.length) errors.push([preset, mode, path, width, bad]);
            report.push([preset, mode, path, width]);
          }
        }
      }
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v), [key, original]);
    await p.reload();
  }
  assert.equal(errors.length, 0, JSON.stringify(errors.slice(0, 8)));
  return report;
}

// Use a dedicated local tab. Each page resets when the test navigates away.
export async function verifyWorkspaceFlows(p) {
  const root = new URL(await p.url()).origin;
  const open = async path => {
    await p.goto(root + path);
    await settle(p);
    await p.snapshot({ scope: "full_page" });
  };
  const click = async selector => {
    await p.snapshot({ scope: "full_page" });
    await p.click(selector);
    await settle(p);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const active = () => p.evaluate(() => document.activeElement.getAttribute("aria-label"));
  try {
    await p.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 920, deviceScaleFactor: 1, mobile: false });
    await open("/charts");
    await click('role:radio[name="7 days"]');
    await click('role:button[name*="Area mode"]');
    await click('role:option[name="Percent"]');
    const timeline = '[aria-label="Visitors timeline"]';
    await p.focus(timeline);
    for (const [key, expected] of [["ArrowRight", /^Dec 25, .*%/], ["End", /^Dec 31, .*%/], ["Escape", /^Total, .*%/]]) {
      await p.keyboard.press(key);
      await settle(p);
      assert.match(await p.evaluate(s => document.querySelector(s).getAttribute("aria-valuetext"), timeline), expected);
    }
    await button("Show all (6)");
    await button("Show less");
    await p.snapshot({ scope: "full_page" });
    await p.focus('button[aria-label*="Mon 00 UTC"]');
    assert.match(await active(), /Missing/);
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowDown");
    assert.match(await active(), /Tue 03 UTC/);

    await open("/marketing");
    await button("New campaign");
    await p.snapshot({ scope: "full_page" });
    await p.fill('role:textbox[name="Campaign name"]', "Winter QA");
    const budget = 'role:textbox[name="Annual demo budget ($)"]';
    await p.fill(budget, "0");
    assert.ok(await p.evaluate(() => [...document.querySelectorAll("button")].some(b => b.innerText === "Create draft" && b.disabled)));
    await p.fill(budget, "1234");
    await button("Create draft");
    await p.snapshot({ scope: "full_page" });
    await p.fill('input[aria-label="Search campaigns"]', "Winter QA");
    await settle(p);
    assert.equal(await p.evaluate(() => document.querySelectorAll("tbody tr").length), 1);
    assert.match(await p.evaluate(() => document.querySelector('[aria-label="Spend & return timeline"]').getAttribute("aria-valuetext")), /Ad spend \$0, ROAS —/);
    await p.fill('input[aria-label="Search campaigns"]', "missing-campaign");
    await p.waitForFunction(() => document.querySelector("main").innerText.includes("No campaigns match"));
    await button("Reset");

    await open("/project-board");
    await p.dragAndDrop('[data-ticket="UI-100"]', '[data-ticket="UI-103"]');
    await p.waitForFunction(() => document.querySelector('[data-lane="To do"] article')?.dataset.ticket === "UI-100");
    await button("New ticket");
    await p.snapshot({ scope: "full_page" });
    await p.fill('[role="dialog"] input[required]', "Review responsive charts");
    await p.fill('role:textbox[name="Add a comment"]', "Check narrow screens");
    await button("Add to draft");
    await button("Create ticket");
    await button("Open UI-115");
    assert.match(await p.evaluate(() => document.querySelector('[role="dialog"]').innerText), /Check narrow screens/);
    await button("Cancel");

    await open("/ai-workbench");
    await button("Run sample");
    await button("Pause");
    await button("Resume");
    await button("Stop");
    await click('text="2. Project delivery"');
    await button("Next");
    await p.keyboard.press("2");
    await p.keyboard.press("3");
    await button("Back");
    await button("Next");
    assert.equal(await p.evaluate(() => document.querySelectorAll('main input[type="checkbox"]:checked').length), 2);
    await button("Next");
    await click('text="4. Other"');
    await p.snapshot({ scope: "full_page" });
    await p.fill('role:textbox[name="Your answer"]', "Team ");
    await p.keyboard.press("3");
    await button("Start run");
    await button("Collapse");
    await button("Hide history");
    await p.waitForFunction(() => !!document.querySelector('section[aria-label="Sample brief"]'), undefined, { timeout: 20000 });
    const result = await p.evaluate(() => document.querySelector("main").innerText);
    assert.match(result, /6 of 6 steps/);
    assert.match(result, /Project delivery · Team 3/);
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.reload();
  }
}
