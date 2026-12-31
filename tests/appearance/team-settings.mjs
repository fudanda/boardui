import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

const paths = ["", "/company", "/integrations", "/notifications", "/account", "/account/security", "/account/password"];

// Run on a local /settings page. Include only the paths needed for a focused rerun.
export async function verifySettings(p, routes = paths) {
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
          await p.goto(origin + "/settings" + path, { timeout: 45000 });
          await p.waitForFunction(data => {
            const root = document.documentElement;
            return root.dataset.fanoquenchUiPreset === data.preset && root.dataset.density === data.density &&
              root.dataset.fontSize === data.fontSize && root.classList.contains("dark") === (data.mode === "dark") &&
              document.querySelector("[data-slot=team-settings]");
          }, data);
          await p.evaluate(async () => { await document.fonts.ready; });
          const nav = await p.evaluate(() => {
            const links = [...document.querySelectorAll('main nav[aria-label="Team settings"] a, main nav[aria-label="Personal center"] a')];
            return [links.length, ...links.filter(a => a.matches('[aria-current=page]')).map(a => a.pathname)];
          });
          assert.deepEqual(nav, [4, "/settings" + path]);
          for (const width of [1366, 1180, 1024, 900, 768, 480, 390, 320]) {
            await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: false });
            await settle(p);
            const bad = await p.evaluate(() => {
              const selectors = 'main, main header, [data-slot=shell-content], main section, [data-slot=settings-card], nav[aria-label="Team settings"], nav[aria-label="Personal center"], main button, main a';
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

// Use a dedicated local tab. Reload to discard the sample mutations on exit.
export async function verifySettingsFlows(p) {
  const root = new URL(await p.url()).origin + "/settings";
  const click = async selector => {
    await p.snapshot({ scope: "full_page" });
    await p.click(selector);
    await settle(p);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const visit = async name => {
    await click('nav[aria-label="Team settings"] a:text-is("' + name + '")');
    await p.waitForFunction(label =>
      document.querySelector('nav[aria-label="Team settings"] a[aria-current=page]')?.textContent.trim() === label, name);
  };
  const cancel = async () => {
    assert.ok(await p.evaluate(() => [...document.querySelectorAll('[role=dialog], [data-slot=modal-body], [data-slot=otp]')]
      .every(el => el.scrollWidth <= el.clientWidth + 1)));
    await button("Cancel");
    await p.waitForFunction(() => !document.querySelector('[role=dialog]'));
  };
  await p.goto(root + "/company");
  try {
    await p.cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 820, deviceScaleFactor: 1, mobile: false });
    await settle(p);
    await p.snapshot({ scope: "full_page" });
    await p.fill('input[aria-label="City"]', "Rotterdam");
    await p.keyboard.press("Tab");
    await button("Delete workspace");
    assert.ok(await p.evaluate(() => document.querySelector('[role=dialog] button[data-variant=danger]').disabled));
    await cancel();
    await visit("Billing");
    assert.match(await p.evaluate(() => document.querySelector("main").innerText), /Rotterdam/);
    await button("Update card");
    await cancel();
    await button("Change plan");
    await click('role:button[name*="Seats"]');
    await click('role:option[name="24"]');
    await button("Apply plan");
    assert.match(await p.evaluate(() => document.querySelector("main").innerText), /14,112/);
    await visit("Team members");
    assert.match(await p.evaluate(() => document.querySelectorAll('[data-slot=stat-card]')[1].innerText), /Seats left\s+0/);
    await visit("Integrations");
    await click('article[aria-label="Slack"] button[data-variant=danger]');
    await button("Confirm");
    await click('button[aria-label="Account menu"]');
    await click('[role=dialog][aria-label="Personal center"] a[href="/settings/notifications"]');
    await p.waitForSelector('main nav[aria-label="Personal center"] a[aria-current=page]');
    assert.ok(await p.evaluate(() => ['Mentions · Slack', 'New sign-in · Email'].every(label => {
      const input = document.querySelector('input[aria-label="' + label + '"]');
      return input.checked && input.disabled;
    })));
    await click('main nav[aria-label="Personal center"] a[href="/settings/account/security"]');
    await p.waitForSelector('main [aria-label="Two-factor authentication"]');
    await button("Disable");
    await cancel();
    assert.ok(await p.evaluate(() => document.querySelector("main").innerText.includes("Disable")));
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.reload();
  }
}
