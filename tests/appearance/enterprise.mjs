// Use an ego-browser Page at /enterprise/sessions. Do not change unrelated preferences.
import assert from "node:assert/strict";

export async function frames(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))));
}

export async function appearance(page, values) {
  await page.evaluate(values => {
    for (const [key, newValue] of Object.entries(values)) {
      if (newValue === null) localStorage.removeItem(key);
      else localStorage.setItem(key, newValue);
      window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
    }
  }, values);
  await frames(page);
}

export async function matrix(page, check, readySelector = '[data-slot="pro-table"][aria-busy="false"]') {
  const style = "fanoquench-ui:appearance:v1";
  const language = "fanoquench-ui:language:v1";
  const original = await page.evaluate(keys => Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), [style, language]);
  const cases = [];
  try {
    for (const preset of ["fanoquench-ui", "ant", "semi"]) {
      for (const mode of ["light", "dark"]) {
        for (const lang of ["en-US", "zh-CN"]) {
          await appearance(page, {
            [style]: JSON.stringify({ ...JSON.parse(original[style] || "{}"), preset, mode }),
            [language]: lang,
          });
          await page.waitForFunction(([preset, mode, lang, ready]) => {
            const html = document.documentElement;
            return html.dataset.fanoquenchUiPreset === preset && html.classList.contains("dark") === (mode === "dark")
              && html.lang === lang && !!document.querySelector(ready);
          }, [preset, mode, lang, readySelector], { timeout: 5000 });
          await check(lang);
          cases.push([preset, mode, lang]);
        }
      }
    }
    return cases.length;
  } finally {
    await appearance(page, original);
  }
}

// S09: start with a draft keyword, selected scope, and confirmation open.
export async function checkSessionDialog(page) {
  function read() {
    return page.evaluate(() => {
      const dialog = document.querySelector('[role="alertdialog"]');
      const bounds = dialog.getBoundingClientRect();
      return {
        draft: document.querySelector('input[type="search"]').value,
        page: document.querySelector('[data-slot="pro-table"] [aria-current="page"]')?.innerText,
        key: dialog.innerText.match(/S-\d+/)?.[0],
        scope: dialog.querySelector("input:checked")?.value,
        visible: bounds.left >= -1 && bounds.right <= innerWidth + 1 && bounds.bottom <= innerHeight + 1,
        label: dialog.innerText.split("\n")[0],
      };
    });
  }
  const initial = await read();
  assert.ok(initial.key && initial.draft && initial.page && initial.scope);
  return matrix(page, async lang => {
    assert.deepEqual(await read(), { ...initial, visible: true, label: lang === "zh-CN" ? "强制下线" : "Force sign out" });
  });
}

// S10: start with at least 10 visible records and the default columns.
export async function checkSessionLayout(page) {
  const sizes = [1440, 1024, 768, 390, 320];
  try {
    return sizes.length * await matrix(page, async () => {
      for (const width of sizes) {
        await page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: false });
        await frames(page);
        const measure = () => page.evaluate(() => {
          const scroller = document.querySelector(".fanoquench-ui-table-scroller");
          const header = scroller.querySelector("thead th");
          return {
            width: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth,
            left: scroller.scrollLeft, top: scroller.scrollTop,
            opacity: Number(scroller.nextElementSibling.firstElementChild.style.opacity),
            offset: Math.round(header.getBoundingClientRect().top - scroller.getBoundingClientRect().top),
          };
        });
        const before = await measure();
        await page.evaluate(() => document.querySelector(".fanoquench-ui-table-scroller").scrollTo(10000, 300));
        await frames(page);
        const after = await measure();
        assert.ok(after.width === width && after.overflow <= 1 && (width > 768 || after.left > 0)
          && after.top > 0 && after.opacity === 1 && Math.abs(after.offset - before.offset) <= 1, JSON.stringify({ before, after }));
        await page.evaluate(() => document.querySelector(".fanoquench-ui-table-scroller").scrollTo(0, 0));
        await frames(page);
        assert.equal((await measure()).opacity, 0);
      }
    });
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}
