import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";
import { presetIds } from "../../styles/presets/presets.ts";

const titles = ["Radar chart", "Radial chart", "Sankey chart", "Scatter chart",
  "Contributions", "Most active days", "Activity rings", "Sleep score", "Steps chart"];

async function ready(p) {
  await p.waitForFunction(() => document.querySelectorAll("main [data-slot=insight-card]").length === 15 &&
    document.querySelectorAll('main svg.recharts-surface').length >= 5);
  await p.evaluate(async () => { await document.fonts.ready; });
  await settle(p);
}

export async function verifyAdvancedCharts(p, screenshotDir) {
  const key = "fanoquench-ui:appearance:v1";
  const original = await p.evaluate(k => localStorage.getItem(k), key);
  const url = new URL("/charts", await p.url()).href;
  const report = [];
  const snap = () => p.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snap();
    await p.click(selector);
    await settle(p);
  };
  const choose = async (label, value) => {
    await click('role:button[name*="' + label + '"]');
    await click('role:option[name="' + value + '"]');
  };
  const read = name => p.evaluate(title => document.querySelector('section[aria-label="' + title + '"]').innerText, name);
  const group = name => click('role:link[name="' + name + '"]');
  const size = (width, height) => p.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  try {
    for (const preset of presetIds) {
      for (const mode of ["light", "dark"]) {
        await size(1440, 1080);
        const data = { preset, mode, density: mode === "dark" ? "compact" : "comfortable",
          fontSize: mode === "dark" ? "large" : "default", motion: "reduced", accent: { kind: "default" } };
        await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, data]);
        await p.goto(url);
        await ready(p);
        assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll("main [data-slot=insight-card]")].slice(6)
          .map(node => node.ariaLabel)), titles);
        assert.deepEqual(await p.evaluate(() => [document.documentElement.dataset.fanoquenchUiPreset,
          document.documentElement.classList.contains("dark")]), [preset, mode === "dark"]);
        for (const name of ["Analytics", "Activity"]) {
          await group(name);
          const top = await p.evaluate(id => document.getElementById(id).getBoundingClientRect().top, name.toLowerCase());
          assert.ok(top > 0 && top < 300, name + " anchor at " + top);
          if (screenshotDir) await p.screenshot({ path: screenshotDir + "/" + name + "-" + preset + "-" + mode + ".png" });
        }
        await click('button[aria-label="Dec 16, 2026"]');
        assert.match(await read("Activity rings"), /Dec 16, 2026/);
        await click('section[aria-label="Steps chart"] button[aria-label="Next"]');
        assert.match(await read("Steps chart"), /3 of 7 days synced/);
        assert.match(await read("Sleep score"), /No score/);
        await click('section[aria-label="Sleep score"] button[aria-label="Previous"]');
        assert.match(await read("Steps chart"), /7 of 7 days synced/);

        const scroll = async where => {
          await p.evaluate(where => {
            const el = document.querySelector('[aria-label="Activity history"]');
            el.scrollTop = where === "end" ? el.scrollHeight : where;
          }, where);
          await settle(p);
          return p.evaluate(() => {
            const el = document.querySelector('[aria-label="Activity history"]');
            return [el.children.length, ...Array.from(el.nextElementSibling.children, node => Number(node.style.opacity))];
          });
        };
        assert.deepEqual(await scroll(0), [3, 0, 0, 0]);
        assert.deepEqual(await scroll(12), [3, .5, .5, .5]);
        assert.deepEqual(await scroll("end"), [4, 1, 1, 1]);
        assert.doesNotMatch(await read("Most active days").then(s => s.split("\n")[1]), /December/);
        assert.deepEqual(await scroll(0), [4, 0, 0, 0]);

        await group("Analytics");
        await snap();
        await p.focus('button[aria-label^="Quality,"]');
        await settle(p);
        assert.match(await read("Radar chart"), /Quality · 9 of 10/);
        await p.keyboard.press("Escape");
        await choose("Radial layout", "Gauge");
        await click('section[aria-label="Radial chart"] button:has-text("Growth")');
        assert.match(await read("Radial chart"), /Growth · Budget \$36,000/);
        report.push([preset, mode]);
      }
    }

    await size(390, 910);
    await p.goto(url);
    await ready(p);
    for (const variant of ["Outline", "Dotted", "Score", "Filled"]) await choose("Radar style", variant);
    for (const variant of ["Grid", "Single", "Half rings", "Gauge", "Thin", "Solid", "Stacked half", "Labels", "Rings"]) await choose("Radial layout", variant);
    await choose("Inspect flow", "Revenue → Product");
    assert.match(await read("Sankey chart"), /\$41,500/);
    await click('role:radio[name="Dots"]');
    await choose("Holding", "Dawn");
    assert.match(await read("Scatter chart"), /Risk 8% · Return 3% · \$6,000/);
    await choose("Holding", "Grove");
    assert.match(await read("Scatter chart"), /Risk 8% · Return 3% · No amount/);
    await snap();
    await p.hover('section[aria-label="Scatter chart"] svg.recharts-surface circle >> nth=0');
    await settle(p);
    assert.match(await read("Scatter chart"), /Risk 16% · Return 8%/);
    await p.mouse.move(5, 5, { label: "Leave the scatter plot" });
    await settle(p);
    assert.match(await read("Scatter chart"), /Risk 8% · Return 3% · No amount/);
    await choose("Contribution year", "2024");
    await choose("Week starts on", "Sunday");
    await choose("Contribution palette", "Iris");
    await snap();
    await p.focus('[role="gridcell"][aria-label^="Feb 29, 2024"]');
    await p.keyboard.press("ArrowDown");
    await settle(p);
    assert.match(await read("Contributions"), /Mar 1, 2024/);
    assert.equal(await p.evaluate(() => document.querySelectorAll('[role="gridcell"][data-date]').length), 366);
    return report;
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v), [key, original]);
    await p.reload();
  }
}
