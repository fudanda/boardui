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
  for (const preset of presets) {
    await verifyPreset(p, origin, preset);
  }
}

async function verifyPreset(p, origin, { id, name }) {
  await p.goto(origin + "/dashboard");
  await appearance(p);
  await p.click("text=Reset appearance");
  await settle(p);
  await p.snapshot();
  await p.click('button[role=radio]:text-is("' + name + '")');
  await settle(p);
  assert.equal(await p.evaluate(() => document.querySelector('[aria-label="Design style"] [aria-checked=true]')?.innerText), name);
  await p.click("text=Dark");
  await p.waitForFunction(() => document.documentElement.matches("html.dark:not(.theme-transitioning)"));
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
    console.log(path, route);
  }
  await p.goto(origin + "/dashboard");
  await appearance(p);
  await p.click("text=Reset appearance");
  await settle(p);
  await close(p);
  assert.equal(await p.evaluate(() => document.documentElement.dataset.boarduiPreset), "boardui");
}
