import { presets } from "../../styles/presets/presets.ts";
import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

async function appearance(p) {
  await p.snapshot();
  await p.click("a[aria-label=Settings]");
  await p.waitForSelector("button[aria-label=Appearance]", { timeout: 10000 });
  await settle(p);
  await p.snapshot();
  await p.click("button[aria-label=Appearance]");
  await p.waitForSelector("[data-slot=settings-appearance]");
  await p.snapshot({ scope: "full_page" });
}

async function close(p) {
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => !document.querySelector("[data-slot=settings-modal]"));
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Settings");
}

export async function verifyApplication(p, origin) {
  let baseline;
  for (const preset of presets) {
    const previews = await verifyPreset(p, origin, preset);
    baseline ??= previews;
    assert.deepEqual(previews, baseline, "candidate previews changed under " + preset.id);
  }
}

async function previewStyles(p) {
  return p.evaluate(() => [...document.querySelectorAll("[data-slot=style-preview]")].map(card =>
    ["field", "primary", "secondary"].map(part => {
      const el = card.querySelector("[data-preview-" + part + "]");
      const css = getComputedStyle(el);
      return [el.offsetHeight, css.borderRadius, css.backgroundColor, css.backgroundImage, css.borderColor, css.boxShadow];
    })));
}

// Use real pointer hits during the reveal. Waiting for idle between taps
// would hide a snapshot intercepting clicks meant for the underlying radios.
export async function verifyThemeInterruptions(p, origin) {
  await p.goto(origin + "/dashboard");
  await appearance(p);
  await p.click("text=Reset appearance");
  await settle(p);
  await p.snapshot({ scope: "full_page" });
  await p.click("text=Light");
  await settle(p);

  async function tap(mode) {
    const [x, y] = await p.evaluate(value => {
      const radio = document.querySelector(`[aria-label=Theme] input[value="${value}"]`);
      const box = radio.closest("label").getBoundingClientRect();
      return [box.left + box.width / 2, box.top + box.height / 2];
    }, mode);
    await p.mouse.click(x, y, { label: "Select " + mode + " theme" });
  }

  for (const mode of ["dark", "light", "dark"]) {
    await tap(mode);
    await p.waitForFunction(value =>
      document.querySelector("[aria-label=Theme] input:checked")?.value === value &&
      document.getAnimations().some(a => a.animationName === "boardui-theme-mask-reveal" && a.playState === "running"),
    mode, { timeout: 3000 });
  }
  await tap("system");
  await settle(p);
  assert.deepEqual(await p.evaluate(() => [
    document.querySelector("[aria-label=Theme] input:checked")?.value,
    JSON.parse(localStorage.getItem("boardui:appearance:v1")).mode,
    document.documentElement.classList.contains("dark") === matchMedia("(prefers-color-scheme: dark)").matches,
    document.documentElement.classList.contains("theme-transitioning"),
    !!document.getElementById("boardui-theme-transition-style"),
  ]), ["system", "system", true, false, false]);
  await p.snapshot({ scope: "full_page" });
  await p.click("text=Reset appearance");
  await settle(p);
  await close(p);
}

async function verifyPreset(p, origin, { id, name }) {
  await p.goto(origin + "/dashboard");
  await appearance(p);
  await p.click("text=Reset appearance");
  await settle(p);
  await p.snapshot();
  await p.click('loc=role:radio[name="' + name + '"]');
  await settle(p);
  const style = await p.evaluate(() => {
    const group = document.querySelector('[aria-label="Design style"]');
    const preview = group.querySelector('[aria-checked=true] [data-slot=style-preview]');
    const field = document.querySelector('[data-slot=settings-appearance] [aria-label="Font size"]');
    const cards = [...group.querySelectorAll("[data-slot=style-preview]")];
    return {
      id: preview?.dataset.style,
      count: cards.length,
      radii: cards.map(card => getComputedStyle(card.querySelector("[data-preview-field]")).borderRadius),
      overflow: group.scrollWidth > group.clientWidth || cards.some(card => card.scrollWidth > card.clientWidth),
      fieldRadius: getComputedStyle(field).borderRadius,
      fieldHeight: field.offsetHeight,
    };
  });
  assert.deepEqual(style, {
    id, count: presets.length, radii: ["5px", "3px", "2px"], overflow: false,
    fieldRadius: { boardui: "10px", ant: "6px", semi: "3px" }[id],
    fieldHeight: id === "boardui" ? 38 : 32,
  });
  const light = await previewStyles(p);
  assert.deepEqual(light.map(parts => parts[0][0]), [18, 16, 16]);
  await p.click("text=Dark");
  await p.waitForFunction(() => document.documentElement.matches("html.dark:not(.theme-transitioning)"));
  await settle(p);
  const dark = await previewStyles(p);
  assert.notDeepEqual(light, dark);
  await p.click('[data-slot=settings-appearance] [role=radio]:text-is("Compact")');
  await p.click('[data-slot=settings-appearance] button[aria-label="Font size"]');
  await p.snapshot();
  await p.click('loc=role:option[name="Large"]');
  await settle(p);
  await p.focus('input[aria-label="Reduce motion"]');
  await p.keyboard.press("Space");
  await settle(p);
  await close(p);
  for (const path of ["/dashboard", "/components", "/login", "/signup", "/"]) {
    await p.goto(origin + path);
    await p.snapshot();
    await p.evaluate(async () => { await document.fonts.ready; });
    await settle(p);
    const route = await p.evaluate(() => {
      const root = document.documentElement;
      const content = document.querySelector("[data-slot=shell-content]");
      return [
        root.dataset.boarduiPreset, root.dataset.density, root.dataset.motion, root.dataset.fontSize,
        root.classList.contains("dark"), root.lang, root.scrollWidth - root.clientWidth,
        content ? content.scrollWidth - content.clientWidth : 0,
      ];
    });
    assert.deepEqual(route, [id, "compact", "reduced", "large", true, "en-US", 0, 0], path);
    if (path === "/dashboard") {
      const dashboard = await p.evaluate(() => {
        const css = name => getComputedStyle(document.querySelector("[data-slot=" + name + "]"));
        return {
          radius: css("stat-card").borderRadius,
          search: css("sidebar-search").borderRadius,
          height: css("sidebar-search").height,
          colors: new Set([...document.querySelectorAll("[data-slot=stat-icon]")].map(el => {
            const style = getComputedStyle(el);
            return [style.backgroundImage, style.backgroundColor].join(" ");
          })).size,
        };
      });
      assert.equal(dashboard.radius, { boardui: "16px", ant: "8px", semi: "6px" }[id]);
      if (id !== "boardui") {
        assert.equal(dashboard.search, style.fieldRadius);
        assert.equal(dashboard.height, "32px");
      }
      assert.equal(dashboard.colors, 4);
      await p.click('button[aria-label="Quick Search"]');
      await p.waitForSelector('[data-slot=sidebar-search] input');
      await settle(p);
      const active = await p.evaluate(() => {
        const search = document.querySelector("[data-slot=sidebar-search]");
        return [getComputedStyle(search).height, search.contains(document.activeElement)];
      });
      assert.deepEqual(active, [dashboard.height, true]);
      await p.keyboard.press("Escape");
    }
    console.log(path, route);
  }
  await p.goto(origin + "/dashboard");
  await appearance(p);
  await p.click("text=Reset appearance");
  await settle(p);
  await close(p);
  assert.equal(await p.evaluate(() => document.documentElement.dataset.boarduiPreset), "boardui");
  return { light, dark };
}

// Isolated origin only. Exercise the same picker at phone widths and with a keyboard.
export async function verifyStylePicker(p, origin) {
  try {
    for (const width of [390, 320]) {
      await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: false });
      await p.goto(origin + "/dashboard");
      await p.snapshot();
      await p.click('button[aria-label="Open navigation"]');
      await settle(p);
      await appearance(p);
      await p.click("text=Reset appearance");
      await settle(p);
      await p.snapshot({ scope: "full_page" });
      await p.focus('loc=role:radio[name="BoardUI"]');
      for (const { id } of presets) {
        if (id !== "boardui") {
          await p.keyboard.press("ArrowRight");
          await p.keyboard.press("Space");
          await settle(p);
        }
        const result = await p.evaluate(() => {
          const group = document.querySelector('[aria-label="Design style"]');
          const selected = group.querySelectorAll('[aria-checked="true"]');
          const items = [...group.querySelectorAll("button")];
          const fits = [document.documentElement, group, ...items].every(el => el.scrollWidth <= el.clientWidth + 1);
          return [document.documentElement.dataset.boarduiPreset, selected.length,
            document.activeElement === selected[0], fits, new Set(items.map(el => el.offsetTop)).size];
        });
        assert.deepEqual(result, [id, 1, true, true, 1], width + "px " + id + " " + result.join(","));
      }
      await p.click("text=Reset appearance");
      await settle(p);
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
  }
}
