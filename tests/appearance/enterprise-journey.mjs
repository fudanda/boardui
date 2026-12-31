// Start on a dedicated local /enterprise/users page with the default demo data.
import assert from "node:assert/strict";
import { appearance, frames } from "./enterprise.mjs";

const style = "fanoquench-ui:appearance:v1";
const language = "fanoquench-ui:language:v1";
const viewport = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });

export async function verifyEnterpriseJourney(page) {
  const original = await page.evaluate(keys => Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), [style, language]);
  const activateRowAction = async selector => {
    await page.snapshot({ scope: "full_page" });
    // Enter the grid at a row so React Aria tracks the active cell for focus restoration.
    await page.evaluate(s => document.querySelector(s).closest("tr").focus(), selector);
    await frames(page);
    for (let i = 0; i < 8; i++) {
      if (await page.evaluate(s => document.activeElement.matches(s), selector)) break;
      await page.keyboard.press("ArrowLeft");
      await frames(page);
    }
    assert.ok(await page.evaluate(s => document.activeElement.matches(s), selector), selector);
    await page.keyboard.press("Enter");
    await frames(page);
  };
  const activate = async (selector, key = "Enter") => {
    await page.snapshot({ scope: "full_page" });
    await page.focus(selector);
    await frames(page);
    await page.keyboard.press(key);
    await frames(page);
  };
  const close = async trigger => {
    await page.waitForFunction(() => !!document.activeElement.closest("[role=dialog]") &&
      !document.querySelector("[data-entering]"), undefined, { timeout: 5000 });
    await page.keyboard.press("Escape");
    await page.waitForFunction(s => !document.querySelector("[role=dialog]") && document.activeElement.matches(s),
      trigger, { timeout: 5000 });
  };
  const set = async (preset, mode, lang) => {
    await appearance(page, {
      [style]: JSON.stringify({ ...JSON.parse(original[style] || "{}"), preset, mode }),
      [language]: lang,
    });
  };
  const navigate = async (path, ready, preset, mode, lang) => {
    const href = "/enterprise/" + path;
    await activate('aside a[href="' + href + '"]');
    await page.waitForFunction(([href, ready]) => location.pathname === href && !!document.querySelector(ready),
      [href, ready], { timeout: 30000 });
    await frames(page);
    assert.deepEqual(await page.evaluate(() => {
      const html = document.documentElement;
      return [html.dataset.fanoquenchUiPreset, html.classList.contains("dark"), html.lang,
        document.querySelector('aside a[aria-current=page]')?.getAttribute("href")];
    }), [preset, mode === "dark", lang, href], path);
  };
  const responsive = async (preset, selector, check) => {
    for (const mode of ["light", "dark"]) {
      for (const lang of ["zh-CN", "en-US"]) {
        await set(preset, mode, lang);
        for (const width of [1440, 1024, 768, 390, 320]) {
          await viewport(page, width);
          await frames(page);
          const actual = await page.evaluate(s => {
            const html = document.documentElement;
            const box = document.querySelector(s)?.getBoundingClientRect();
            return [html.dataset.fanoquenchUiPreset, html.classList.contains("dark"), html.lang, innerWidth,
              html.scrollWidth <= innerWidth + 1, !!box?.width && box.left >= -1 && box.right <= innerWidth + 1];
          }, selector);
          assert.deepEqual(actual, [preset, mode === "dark", lang, width, true, true], selector);
          await check(lang);
        }
      }
    }
    await viewport(page, 1440);
    await frames(page);
  };
  const view = "tbody tr:first-child [data-view-user]";
  const grants = "[data-grants=review]";
  const card = "[data-slot=file-card][data-selected=true]";
  const details = "[data-slot=analytics-demo] tbody tr:first-child td:last-child button";
  const completed = [];
  try {
    await viewport(page, 1440);
    await page.waitForSelector(view);
    for (const preset of ["fanoquench-ui", "ant", "semi"]) {
      await set(preset, "light", "zh-CN");
      await activateRowAction(view);
      await page.waitForSelector("[role=dialog] input[name=name][readonly]");
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => !!document.activeElement.closest("[role=dialog]")));
      await close(view);

      await navigate("roles", grants, preset, "light", "zh-CN");
      await activateRowAction(grants);
      await page.waitForSelector("[data-slot=permission-tree]");
      assert.ok(await page.evaluate(() => [...document.querySelectorAll("[data-slot=permission-tree] input")].some(el => el.indeterminate)));
      await close(grants);

      await navigate("files", "[data-slot=file-browser]", preset, "light", "zh-CN");
      await activate('[data-slot=file-card] input[aria-label="选择 春花.webp"]', "Space");
      await page.waitForSelector(card);
      await responsive(preset, card, async lang => {
        const labels = await page.evaluate(s => [...document.querySelectorAll(s + " input:checked")].map(el => el.ariaLabel), card);
        assert.deepEqual(labels, [lang === "zh-CN" ? "选择 春花.webp" : "Select Spring flowers.webp"]);
      });

      await navigate("analytics", details, preset, "dark", "en-US");
      await activate('role:button[name="Failed · 10"]');
      await page.waitForFunction(() => document.querySelector("[data-slot=pro-table]").innerText.includes("Event log · 10"));
      const id = await page.evaluate(() => document.querySelector("tbody tr[data-key]").dataset.key);
      await activateRowAction(details);
      await page.waitForSelector("[data-slot=entity-detail]");
      await responsive(preset, "[data-slot=entity-detail]", async lang => {
        const state = await page.evaluate(id => {
          const panel = document.querySelector("[data-slot=entity-detail]");
          return [panel.innerText.includes(id), panel.querySelectorAll("[data-slot=json-viewer]").length,
            /demo-token|demo@example.com|demo-session/.test(panel.innerText),
            document.querySelector("[data-slot=pro-table]").innerText.split("\n").find(line => line.endsWith(" · 10"))];
        }, id);
        assert.deepEqual(state, [true, 2, false, lang === "zh-CN" ? "事件日志 · 10" : "Event log · 10"]);
      });
      await close(details);
      await navigate("users", view, preset, "dark", "en-US");
      completed.push(preset);
    }
    return completed;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, original);
  }
}
