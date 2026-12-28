import { presets } from "../../styles/presets/presets.ts";
import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";
import { directories } from "./inventory.mjs";

async function click(p, target) {
  await p.snapshot({ scope: "full_page" });
  await p.click(target);
  await settle(p);
}

async function pick(p, label, option) {
  await click(p, 'loc=role:button[name*="' + label + '"]');
  await click(p, 'loc=role:option[name="' + option + '"]');
}

export async function checkGallery(p, { preset, density, rtl, dark }) {
  await p.evaluate(async () => { await document.fonts.ready; });
  await settle(p);
  const sample = await p.evaluate(() => {
    const $ = selector => document.querySelector(selector);
    const root = document.documentElement;
    const cards = [...document.querySelectorAll("[data-example]")];
    const indicatorErrors = [];
    for (const [indicator, selected] of [
      ["segmented-indicator", "[data-slot=segmented-item][data-selected]"],
      ["pill-indicator", "[data-pill-selected]"],
      ["tabs-indicator", "[data-slot=tabs-tab][data-selected]"],
    ]) {
      const a = $('[data-slot="' + indicator + '"]').getBoundingClientRect();
      const b = $(selected).getBoundingClientRect();
      if (Math.abs(a.left - b.left) > 1 || Math.abs(a.width - b.width) > 1) indicatorErrors.push(indicator);
    }
    const button = $("[data-example=buttons] button");
    return {
      preset: root.dataset.boarduiPreset ?? "boardui",
      density: root.dataset.density ?? "comfortable",
      rtl: root.dir === "rtl", dark: root.classList.contains("dark"),
      rendered: cards.filter(e => e.lastElementChild.querySelector("[data-slot]") && e.offsetHeight).map(e => e.dataset.example).sort(),
      overflow: cards.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.dataset.example),
      indicatorErrors,
      radius: getComputedStyle(button).borderRadius,
      gradient: getComputedStyle(button).backgroundImage !== "none",
      sizes: [button, $("[data-example=buttons] button:nth-child(2)"), $("[data-example=buttons] button:nth-child(3)"),
        $("[data-example=input] [data-slot=input-control]"), $("[data-example=number-field] [data-slot=input-control]"),
        $("[data-example=time-field] [data-slot=input-control]"), $("[data-example=select] [data-slot=select-trigger]"),
        $("[data-slot=tree-item]"), $("[data-slot=button-group]")].map(e => e.offsetHeight),
      flow: getComputedStyle($("[data-slot=otp]")).direction,
      rows: $("tbody tr").offsetHeight,
      pageOverflow: root.scrollWidth > root.clientWidth,
      foreground: getComputedStyle($("[data-example=buttons]")).backgroundColor,
      input: $("[data-example=input] input").value,
    };
  });
  assert.deepEqual(sample.rendered, directories);
  assert.deepEqual(sample.overflow, []);
  assert.deepEqual(sample.indicatorErrors, []);
  assert.equal(sample.pageOverflow, false);
  assert.equal(sample.flow, "ltr");
  assert.deepEqual([sample.preset, sample.density, sample.rtl, sample.dark], [preset, density, rtl, dark]);
  const { md, sm, radius, rows } = {
    boardui: { md: 36, sm: 32, radius: "10px", rows: [41, 33] },
    ant: { md: 32, sm: 28, radius: "6px", rows: [33, 29] },
    semi: { md: 32, sm: 24, radius: "3px", rows: [37, 33] },
  }[preset];
  const compact = density === "compact";
  const auto = compact ? sm : md;
  assert.deepEqual(sample.sizes, [auto, md, sm, auto, auto, auto, preset === "boardui" && !compact ? 38 : auto, auto, auto]);
  assert.equal(sample.radius, radius);
  assert.equal(sample.gradient, preset === "boardui");
  assert.equal(sample.rows, rows[Number(compact)]);
  return sample;
}

// Start at /style-pilot/base on an isolated test origin at desktop width.
export async function verifyGallery(p) {
  await p.waitForSelector("[data-slot=segmented-indicator]");
  await click(p, 'loc=role:button[name="恢复默认外观"]');
  await click(p, "text=减少动效");
  await p.fill("[data-example=input] input >> nth=0", "周报草稿");
  const surfaces = new Set();
  for (const dark of [false, true]) {
    if (dark) await pick(p, "明暗模式", "深色");
    for (const density of ["comfortable", "compact"]) {
      if (dark || density === "compact") await pick(p, "界面密度", density === "compact" ? "紧凑" : "舒适");
      for (const rtl of [false, true]) {
        if (rtl) await click(p, "text=从右向左布局");
        for (const { id: preset, name } of presets) {
          await click(p, 'loc=role:button[name="' + name + '"]');
          const result = await checkGallery(p, { preset, density, rtl, dark });
          assert.equal(result.input, "周报草稿");
          surfaces.add(result.foreground);
          console.log(preset, dark, density, rtl, result.rendered.length);
        }
      }
      await click(p, "text=从右向左布局");
    }
  }
  assert.equal(surfaces.size, 2);
  const sizes = [];
  for (const name of ["小", "标准", "大"]) {
    await pick(p, "字号", name);
    sizes.push(await p.evaluate(() => getComputedStyle(document.querySelector("[data-example=buttons] button")).fontSize));
  }
  assert.deepEqual(sizes, ["13px", "14px", "16px"]);
  await click(p, 'loc=role:button[name="恢复默认外观"]');
}
