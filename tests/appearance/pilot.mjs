import { presetIds, nextPreset } from "../../styles/presets/presets.ts";
import assert from "node:assert/strict";

async function checkMatrix(p) {
  const results = [];
  for (let i = 0; i < presetIds.length; i++) {
    await p.keyboard.press("Alt+Shift+s");
    results.push(await p.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      await Promise.allSettled(document.getAnimations().filter(a => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity).map(a => a.finished));
      const tracks = [...document.querySelectorAll("[data-matrix] [data-slot=switch-track]")];
      const errors = [];
      for (const track of tracks) {
        const box = track.getBoundingClientRect();
        const thumb = track.querySelector("[data-slot=switch-thumb]").getBoundingClientRect();
        const rtl = getComputedStyle(track).direction === "rtl";
        const right = !!track.dataset.selected !== rtl;
        const offset = right ? box.right - thumb.right : thumb.left - box.left;
        if (offset < 1 || Math.abs(offset - (thumb.top - box.top)) > 0.5)
          errors.push([track.dataset.size, track.dataset.shape, rtl, right, offset]);
      }
      const icon = document.querySelector("[data-samples] button");
      const addon = document.querySelector("[data-samples] [data-slot=input-control]");
      const normal = document.querySelector("section [data-slot=input-control]");
      return { preset: document.documentElement.dataset.fanoquenchUiPreset, count: tracks.length,
        errors, icon: [icon.offsetWidth, icon.offsetHeight], inputs: [addon.offsetHeight, normal.offsetHeight] };
    }));
  }
  assert.deepEqual(results.map(x => x.preset).sort(), [...presetIds].sort());
  console.log(results);
  for (const item of results) {
    if (item.count !== 24 || item.errors.length || item.icon[0] !== item.icon[1] || item.inputs[0] !== item.inputs[1])
      throw new Error(JSON.stringify(item));
  }
}

export async function settle(p) {
  await p.evaluate(async () => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await Promise.allSettled(document.getAnimations().filter(a => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity).map(a => a.finished));
  });
}

async function checkColors(p) {
  const report = await p.evaluate(styles => {
    const root = document.documentElement;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    function luminance(color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r,g,b] = Array.from(ctx.getImageData(0, 0, 1, 1).data).map(v => v / 255)
        .map(v => v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return .2126 * r + .7152 * g + .0722 * b;
    }
    const contrast = (a, b) => (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
    const probe = document.createElement("span");
    root.append(probe);
    const sample = token => {
      probe.style.color = "var(" + token + ")";
      return luminance(getComputedStyle(probe).color);
    };
    const preset = root.dataset.fanoquenchUiPreset;
    const dark = root.classList.contains("dark");
    const orig = root.style.getPropertyValue("--color-accent-500");
    const minima = { text: 100, focus: 100, hint: 100, tab: 100, action: 100, secondary: 100, track: 100 };
    try {
      for (const mode of [true, false]) for (const style of styles) {
        root.classList.toggle("dark", mode);
        root.dataset.fanoquenchUiPreset = style;
        for (const accent of ["", "#ffff00", "#fefefe", "#010101", "#00ff00", "#ff00ff"]) {
          root.style.setProperty("--color-accent-500", accent);
          const surface = sample("--color-background-primary-default");
          minima.text = Math.min(minima.text, contrast(sample("--fanoquench-ui-solid"), sample("--color-text-white")));
          minima.focus = Math.min(minima.focus, contrast(sample("--color-border-focus-ring"), surface));
          minima.hint = Math.min(minima.hint, contrast(sample("--color-text-secondary"), surface));
          minima.tab = Math.min(minima.tab, contrast(sample("--fanoquench-ui-tab-accent"), surface));
          if (style !== "fanoquench-ui") {
            const track = sample("--fanoquench-ui-track-active");
            minima.track = Math.min(minima.track, contrast(track, surface),
              contrast(track, sample("--color-background-tertiary-default")));
            for (const state of ["default", "hover", "active"]) {
              minima.action = Math.min(minima.action, contrast(sample("--fanoquench-ui-primary-" + state), sample("--color-text-white")));
            }
            minima.secondary = Math.min(minima.secondary, contrast(sample("--fanoquench-ui-emphasis"), sample("--fanoquench-ui-tint")));
          }
        }
      }
      return minima;
    } finally {
      root.dataset.fanoquenchUiPreset = preset;
      root.classList.toggle("dark", dark);
      root.style.setProperty("--color-accent-500", orig);
      probe.remove();
    }
  }, presetIds);
  console.log(report);
  assert.ok(report.text >= 4.5 && report.focus >= 3 && report.hint >= 4.5 && report.tab >= 4.5);
  assert.ok(report.action >= 4.5 && report.secondary >= 4.5);
  assert.ok(report.track >= 3, JSON.stringify(report));
}

async function checkMinimal(p) {
  const values = await p.evaluate(async () => {
    const root = document.documentElement;
    const saved = root.dataset.fanoquenchUiPreset;
    const sheet = document.createElement("style");
    sheet.textContent = 'html[data-fanoquench-ui-preset="minimal"] { --fanoquench-ui-control-height-md:40px; --fanoquench-ui-control-py:10px; --fanoquench-ui-control-radius:2px; --fanoquench-ui-switch-decoration:none; }';
    document.head.append(sheet);
    try {
      root.dataset.fanoquenchUiPreset = "minimal";
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const get = name => getComputedStyle(document.querySelector('section [data-slot="' + name + '"]'));
      return [get("button").height, get("input-control").height, get("input-control").borderRadius, get("switch-decoration").display];
    } finally {
      sheet.remove();
      root.dataset.fanoquenchUiPreset = saved;
    }
  });
  console.log(values);
  assert.deepEqual(values, ["40px", "40px", "2px", "none"]);
}

// Run on a fresh page using an isolated local preview origin.
// Computed font-weight alone cannot detect when 400 and 500 use the same
// system face. Inspect the glyphs actually rendered by ego-lite.
async function checkFonts(p, selectors) {
  await p.evaluate(async () => {
    await document.fonts.ready;
  });
  await p.cdp("DOM.enable");
  await p.cdp("CSS.enable");
  const { root } = await p.cdp("DOM.getDocument");
  const faces = [];
  for (const [selector, weight] of selectors) {
    const { nodeId } = await p.cdp("DOM.querySelector", { nodeId: root.nodeId, selector });
    assert.ok(nodeId, selector);
    const { fonts } = await p.cdp("CSS.getPlatformFontsForNode", { nodeId });
    assert.equal(await p.evaluate(s => getComputedStyle(document.querySelector(s)).fontWeight, selector), String(weight));
    assert.ok(fonts.length && fonts.every(f => f.isCustomFont && f.familyName.startsWith("Noto Sans SC")),
      selector + " " + JSON.stringify(fonts));
    faces.push(fonts[0].postScriptName);
  }
  return faces;
}

async function checkTypeScale(p) {
  await p.evaluate(() => {
    const samples = document.createElement("div");
    samples.id = "weight-probe";
    samples.setAttribute("aria-hidden", "true");
    samples.style.position = "absolute";
    // Probe the font axis without requiring otherwise unused Tailwind classes.
    for (const weight of [400, 500, 600, 700]) {
      const sample = document.createElement("span");
      sample.className = "text-body-regular";
      sample.style.fontWeight = String(weight);
      sample.textContent = "项目设置";
      samples.append(sample);
    }
    document.querySelector("main").append(samples);
    samples.getBoundingClientRect();
  });
  try {
    const faces = await checkFonts(p, [400, 500, 600, 700].map((weight, i) =>
      ["#weight-probe span:nth-child(" + (i + 1) + ")", weight]));
    assert.equal(new Set(faces).size, 4, faces.join(", "));
    console.log("Chinese weights", faces);
  } finally {
    await p.evaluate(() => document.getElementById("weight-probe")?.remove());
  }
}

export async function verifyPilot(p) {
  await p.waitForSelector("[data-slot=tabs-indicator]");
  await checkTypeScale(p);
  await checkFonts(p, [["h1", 500], ["aside h2", 600], ["section [data-slot=button-label]", 500]]);
  await checkColors(p);
  await checkMinimal(p);
  const toggle = async () => {
    const before = await p.evaluate(() => document.documentElement.dataset.fanoquenchUiPreset);
    await p.keyboard.press("Alt+Shift+s");
    await settle(p);
    const after = await p.evaluate(() => document.documentElement.dataset.fanoquenchUiPreset);
    assert.equal(after, nextPreset(before));
  };
  async function click(name) {
    assert.ok((await p.snapshot({ scope: "full_page" })).includes(name), name);
    await p.click('loc=role:button[name="' + name + '"]');
    await settle(p);
  }
  for (const selector of ["section input[type=text]", "aside input[type=text]"]) {
    await p.focus(selector);
    await p.evaluate(() => {
      window.probe = document.activeElement;
      window.probe.setSelectionRange(1, 4);
    });
    await toggle();
    assert.ok(await p.evaluate(() => document.activeElement === window.probe &&
      window.probe.selectionStart === 1 && window.probe.selectionEnd === 4));
  }
  await click("设计师 默认角色");
  await p.keyboard.press("ArrowDown");
  await toggle();
  assert.ok(await p.evaluate(() => {
    const menu = document.querySelector('[data-slot="select-content"]');
    const gap = menu.getBoundingClientRect().top - document.querySelector('[data-slot="select-trigger"]').getBoundingClientRect().bottom;
    return Math.abs(gap - 4) <= 1 && document.activeElement.innerText === "开发者" &&
      menu.querySelector('[aria-selected=true]').innerText === "设计师";
  }));
  await p.keyboard.press("Escape");
  await settle(p);
  await click("保存修改");
  await click("当前项目 生效范围");
  await toggle();
  const current = await p.evaluate(() => document.documentElement.dataset.fanoquenchUiPreset);
  const strong = current === "fanoquench-ui" ? 500 : 600;
  await checkFonts(p, [["[data-slot=modal-title]", strong], ["[data-slot=select-item][data-selected]", strong]]);
  assert.ok(await p.evaluate(() => document.querySelector('[role=dialog]') &&
    document.activeElement.dataset.slot === "select-item"));
  for (const slot of ["select-trigger", "button"]) {
    await p.keyboard.press("Escape");
    await settle(p);
    assert.equal(await p.evaluate(() => document.activeElement.dataset.slot), slot);
  }
  assert.ok((await p.snapshot()).includes("通知设置"));
  await p.click('loc=role:tab[name*="通知设置"]');
  await settle(p);
  for (let n = 0; n < presetIds.length; n++) {
    await toggle();
    assert.ok(await p.evaluate(() => {
      const tab = document.querySelector('[role=tab][data-selected]').getBoundingClientRect();
      const line = document.querySelector('[data-slot=tabs-indicator]').getBoundingClientRect();
      return Math.abs(tab.left - line.left) <= 1 && Math.abs(tab.width - line.width) <= 1 &&
        !!document.querySelector("[data-indeterminate]");
    }));
  }
  await click("查看状态样例");
  await checkMatrix(p);
  console.log("Pilot keyboard, tabs, dimensions and nested overlays passed");
}

// Run on a fresh project form. A focused option must stay distinct from the saved value.
export async function verifyMenuDensity(p) {
  const button = async name => {
    await p.snapshot({ scope: "full_page" });
    await p.click('loc=role:button[name="' + name + '"]');
    await settle(p);
  };
  await button("恢复默认外观");
  for (const compact of [false, true]) {
    if (compact) {
      await p.snapshot({ scope: "full_page" });
      await p.click('loc=role:button[name*="界面密度"]');
      await p.snapshot();
      await p.click('loc=role:option[name="紧凑"]');
      await settle(p);
    }
    await button("设计师 默认角色");
    await p.keyboard.press("ArrowDown");
    await settle(p);
    for (const id of presetIds) {
      const result = await p.evaluate(() => {
        const list = document.querySelector("[data-slot=select-list]");
        const selected = list.querySelector('[aria-selected="true"]');
        const focused = document.activeElement;
        return [
          document.documentElement.dataset.fanoquenchUiPreset,
          selected.innerText, focused.innerText, getComputedStyle(focused).outlineStyle,
          focused.offsetHeight, getComputedStyle(focused).paddingInlineStart,
          getComputedStyle(focused).fontWeight, getComputedStyle(selected).fontWeight,
          getComputedStyle(selected).backgroundColor !== getComputedStyle(focused).backgroundColor,
          getComputedStyle(selected).borderRadius,
        ];
      });
      const height = compact ? 28 : id === "semi" ? 36 : 32;
      assert.deepEqual(result, [id, "设计师", "开发者", "solid", height,
        compact || id === "fanoquench-ui" ? "8px" : "12px",
        id === "fanoquench-ui" ? "500" : "400", id === "fanoquench-ui" ? "500" : "600", true,
        { "fanoquench-ui": "10px", ant: "4px", semi: "0px" }[id]]);
      await p.keyboard.press("Alt+Shift+s");
      await settle(p);
    }
    await p.keyboard.press("Escape");
    await settle(p);
  }
  await button("恢复默认外观");
}
