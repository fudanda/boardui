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
      if (Math.abs(a.left - b.left) > 1 || Math.abs(a.width - b.width) > 1 ||
        (indicator === "segmented-indicator" && (Math.abs(a.top - b.top) > 1 || Math.abs(a.height - b.height) > 1))) {
        indicatorErrors.push(indicator);
      }
    }
    const button = $("[data-example=buttons] button");
    const track = $("[data-example=switch] [data-slot=switch-track]");
    const page = $("[data-slot=pagination-page][aria-current]");
    const weight = element => Number(getComputedStyle(element).fontWeight);
    return {
      preset: root.dataset.fanoquenchUiPreset ?? "fanoquench-ui",
      density: root.dataset.density ?? "comfortable",
      rtl: root.dir === "rtl", dark: root.classList.contains("dark"),
      rendered: cards.filter(e => e.lastElementChild.querySelector("[data-slot]") && e.offsetHeight).map(e => e.dataset.example).sort(),
      overflow: cards.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.dataset.example),
      indicatorErrors,
      radius: getComputedStyle(button).borderRadius,
      treeRadius: getComputedStyle($("[data-slot=tree-item]")).borderRadius,
      gradient: getComputedStyle(button).backgroundImage !== "none",
      sizes: [button, $("[data-example=buttons] button:nth-child(2)"), $("[data-example=buttons] button:nth-child(3)"),
        $("[data-example=input] [data-slot=input-control]"), $("[data-example=number-field] [data-slot=input-control]"),
        $("[data-example=time-field] [data-slot=input-control]"), $("[data-example=select] [data-slot=select-trigger]"),
        $("[data-slot=tree-item]"), $("[data-slot=button-group]")].map(e => e.offsetHeight),
      flow: getComputedStyle($("[data-slot=otp]")).direction,
      rows: $("tbody tr").offsetHeight,
      weights: [button, $("[data-example=select] [data-slot=select-trigger]"), $("thead th"), $("tbody td"), page].map(weight),
      switchSize: [track.offsetWidth, track.offsetHeight, track.querySelector("[data-slot=switch-thumb]").offsetWidth],
      pager: [page.offsetWidth, page.offsetHeight, $("[data-slot=pagination] button").offsetHeight],
      tabHeight: $("[data-slot=tabs-tab]").offsetHeight,
      details: ["slider-rail", "slider-fill", "slider-thumb", "slider-dot", "accordion-trigger",
        "segmented-control", "otp-digit", "tag", "chip"].map(slot => $("[data-slot=" + slot + "]").offsetHeight),
      progress: $("[data-slot=progress] [data-slot=progress-track]").offsetHeight,
      otpWidth: $("[data-slot=otp-digit]").offsetWidth,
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
    "fanoquench-ui": { md: 36, sm: 32, radius: "10px", rows: [41, 33] },
    ant: { md: 32, sm: 28, radius: "6px", rows: [55, 29] },
    semi: { md: 32, sm: 24, radius: "3px", rows: [53, 33] },
  }[preset];
  const compact = density === "compact";
  const auto = compact ? sm : md;
  const tree = preset === "fanoquench-ui" ? auto : preset === "semi" && !compact ? 28 : 24;
  assert.deepEqual(sample.sizes, [auto, md, sm, auto, auto, auto, preset === "fanoquench-ui" && !compact ? 38 : auto, tree, auto]);
  assert.deepEqual(sample.details, {
    "fanoquench-ui": [6, 6, 20, 8, 50, compact ? 32 : 36, 48, 28, 24],
    ant: [4, 4, 24, 10, 46, compact ? 28 : 32, 32, 24, 22],
    semi: [4, 4, 24, 8, 36, compact ? 28 : 32, 32, 24, 20],
  }[preset]);
  assert.equal(sample.progress, { "fanoquench-ui": 6, ant: 8, semi: 4 }[preset]);
  assert.equal(sample.otpWidth, sample.details[6]);
  assert.equal(sample.radius, radius);
  assert.equal(sample.treeRadius, { "fanoquench-ui": "12px", ant: "4px", semi: "3px" }[preset]);
  assert.equal(sample.gradient, preset === "fanoquench-ui");
  assert.equal(sample.rows, rows[Number(compact)]);
  assert.deepEqual(sample.weights, {
    "fanoquench-ui": [500, 500, 500, 500, 500], ant: [400, 400, 600, 400, 600], semi: [600, 400, 600, 400, 600],
  }[preset]);
  assert.deepEqual(sample.switchSize, { "fanoquench-ui": [42, 24, 18], ant: [44, 22, 18], semi: [40, 24, 18] }[preset]);
  assert.deepEqual(sample.pager, Array(3).fill(compact ? sm : 32));
  assert.equal(sample.tabHeight, compact ? 36 : { "fanoquench-ui": 36, ant: 46, semi: 52 }[preset]);
  return sample;
}

// Compare real interactive states, including focus while the pointer stays
// over the field. The ring colour must still come from the error token.
export async function verifyControlFeedback(p) {
  const reset = 'role:button[name="恢复默认外观"]';
  await click(p, reset);
  for (const { id, name } of presets) {
    await click(p, 'role:button[name="' + name + '"]');
    for (const label of ["Value", "Minimum", "Maximum"]) {
      const slider = `[data-slot=slider-thumb] input[aria-label="${label}"]`;
      const value = () => p.evaluate(sel => Number(document.querySelector(sel).value), slider);
      await p.focus(slider);
      const before = await value();
      await p.keyboard.press("ArrowRight");
      await settle(p);
      assert.ok(await value() > before, id + " " + label);
      await p.keyboard.press("ArrowLeft");
      await settle(p);
      assert.equal(await value(), before);
    }
    const feedback = () => p.evaluate(() => {
      const button = document.querySelector("[data-example=buttons] [data-variant=primary]");
      const secondary = document.querySelector("[data-example=buttons] [data-variant=secondary]");
      const css = getComputedStyle(button);
      const hover = getComputedStyle(button, "::before");
      return {
        motion: hover.transitionDuration,
        normal: css.backgroundColor,
        secondary: getComputedStyle(secondary).backgroundColor,
        hover: hover.backgroundColor,
        opacity: hover.opacity,
      };
    });
    const base = await feedback();
    assert.equal(base.motion, { "fanoquench-ui": "0.15s", ant: "0.2s", semi: "0s" }[id]);
    assert.notEqual(base.normal, base.secondary);
    await p.hover("[data-example=buttons] button >> nth=0");
    await settle(p);
    const hover = await feedback();
    assert.equal(hover.opacity, "1");
    if (id !== "fanoquench-ui") assert.notEqual(hover.hover, base.normal);
    await click(p, "text=减少动效");
    assert.equal((await feedback()).motion, "0s");
    await click(p, "text=减少动效");
  }
  await click(p, reset);
}

async function verifySemiTriggers(p, fill, hoverFill) {
  for (const slot of ["select-trigger", "date-trigger", "date-range-trigger"]) {
    const selector = `[data-slot="${slot}"]`;
    const target = selector + " >> nth=0";
    const read = () => p.evaluate(sel => {
      const el = document.querySelector(sel);
      const style = getComputedStyle(el);
      return { expanded: el.getAttribute("aria-expanded"), fill: style.backgroundColor, shadow: style.boxShadow };
    }, selector);
    assert.equal((await read()).fill, fill, slot);
    await p.hover(target);
    await settle(p);
    assert.equal((await read()).fill, hoverFill, slot);
    await click(p, target);
    const open = await read();
    assert.equal(open.expanded, "true", slot);
    assert.equal(open.fill, fill, slot);
    assert.match(open.shadow, /1px inset/, slot);
    await p.keyboard.press("Escape");
    await settle(p);
    assert.equal((await read()).expanded, "false", slot);
  }
}

export async function verifyFieldStates(p) {
  const field = "[data-example=input] input >> nth=0";
  const read = () => p.evaluate(() => {
    const css = el => getComputedStyle(el);
    const [normal, invalid] = [...document.querySelectorAll("[data-example=input] [data-slot=input-control]")].map(css);
    return {
      fill: normal.backgroundColor,
      ring: normal.getPropertyValue("--tw-ring-color"),
      shadow: normal.getPropertyValue("--tw-ring-shadow"),
      invalid: invalid.getPropertyValue("--tw-ring-color"),
      error: invalid.getPropertyValue("--color-border-error-default"),
    };
  });
  await click(p, 'role:button[name="恢复默认外观"]');
  for (const dark of [false, true]) {
    if (dark) await pick(p, "明暗模式", "深色");
    for (const { id, name } of presets) {
      await click(p, 'role:button[name="' + name + '"]');
      const idle = await read();
      await p.hover(field);
      await settle(p);
      const hover = await read();
      await p.focus(field);
      await settle(p);
      const focus = await read();
      if (id === "fanoquench-ui") {
        assert.match(idle.shadow, /1px/);
        assert.match(hover.shadow, /2px/);
        assert.notEqual(focus.ring, hover.ring);
      } else if (id === "semi") {
        assert.notEqual(hover.fill, idle.fill);
        assert.equal(hover.ring, "transparent");
        assert.equal(focus.fill, idle.fill);
        assert.match(focus.shadow, /1px/);
        await verifySemiTriggers(p, idle.fill, hover.fill);
      }
      await p.focus("[data-example=input] input >> nth=1");
      await settle(p);
      const invalid = await read();
      assert.ok(invalid.error && invalid.invalid === invalid.error);
      await click(p, "[data-example=modal] button");
      const title = await p.evaluate(() => {
        const style = getComputedStyle(document.querySelector("[data-slot=modal-title]"));
        return [style.fontSize, style.fontWeight, style.lineHeight];
      });
      assert.deepEqual(title, {
        "fanoquench-ui": ["14px", "500", "20px"], ant: ["16px", "600", "24px"], semi: ["18px", "600", "24px"],
      }[id]);
      await p.keyboard.press("Escape");
      await settle(p);
    }
  }
  await click(p, 'role:button[name="恢复默认外观"]');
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
