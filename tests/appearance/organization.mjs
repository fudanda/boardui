// Run with an ego-browser page against the local demo, using the current origin.
import assert from "node:assert/strict";
import { frames, matrix } from "./enterprise.mjs";

export async function verifyRoleLayout(page, origin, panel) {
  const members = panel === "members";
  const trigger = members ? "[data-members=review]" : "[data-grants=review]";
  const ready = members ? "[data-slot=tree-transfer] [data-slot=available]" : "[data-slot=permission-tree]";
  const widths = [1440, 1024, 768, 390, 320];
  const resize = async width => {
    await page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await frames(page);
  };
  try {
    await resize(1440);
    await page.goto(origin + "/enterprise/roles");
    await page.waitForSelector(trigger);
    await page.snapshot({ scope: "full_page" });
    await page.click(trigger);
    await page.waitForSelector(ready);
    const query = members ? "robin" : "admin.users.edit";
    await page.snapshot({ scope: "full_page" });
    await page.fill(ready + ' input[type="search"]', query);
    await page.waitForFunction(() => !document.querySelector("[data-tree-view-exiting]"));
    await page.keyboard.press("Enter");
    await frames(page);
    assert.ok(await page.evaluate(selector => !!document.querySelector(selector), ready), "Filter Enter submitted the form");
    return widths.length * await matrix(page, async () => {
      for (const width of widths) {
        await resize(width);
        const state = await page.evaluate(selector => {
          const panel = document.querySelector("[data-slot=modal-panel]");
          const submit = panel.querySelector("button[type=submit]").getBoundingClientRect();
          const rect = panel.getBoundingClientRect();
          const controls = [...panel.querySelectorAll("[data-slot=modal-body],[data-slot=selection-list]")];
          return {
            width: innerWidth, overflow: Math.max(document.documentElement.scrollWidth - innerWidth,
              ...controls.map(node => node.scrollWidth - node.clientWidth)),
            visible: rect.left >= -1 && rect.right <= innerWidth + 1 && submit.bottom <= innerHeight + 1 && submit.top >= 0,
            query: document.querySelector(selector + ' input[type="search"]').value,
            checked: [...panel.querySelectorAll("[data-slot=tree-item] input:checked")].map(el => el.closest("[data-key]").dataset.key),
            partial: [...panel.querySelectorAll("[data-slot=tree-item] input")].filter(el => el.indeterminate)
              .map(el => el.closest("[data-key]").dataset.key),
            assigned: panel.querySelectorAll("[data-slot=assigned] [data-slot=user-display]").length,
            inherited: panel.querySelector("[data-slot=data-scope-picker] input:checked")?.value,
          };
        }, ready);
        assert.ok(state.width === width && state.visible && state.overflow <= 1, JSON.stringify(state));
        assert.equal(state.query, query);
        if (members) assert.equal(state.assigned, 2);
        else {
          assert.deepEqual(state.checked, ["admin.users.edit"]);
          assert.deepEqual(state.partial, ["admin", "admin.organization", "admin.users"]);
          assert.equal(state.inherited, "inherit");
        }
      }
    }, ready);
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}
