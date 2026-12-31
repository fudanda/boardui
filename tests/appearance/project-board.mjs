import assert from "node:assert/strict";
import { presetIds } from "../../styles/presets/presets.ts";
import { settle } from "./pilot.mjs";

async function inspect(p) {
  return p.evaluate(() => {
    const lane = name => [...document.querySelectorAll('[data-lane="' + name + '"] article')].map(el => el.dataset.ticket);
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const grip = box('[data-grip="UI-100"]');
    const second = box('[data-ticket="UI-101"]');
    const firstToDo = box('[data-ticket="UI-103"]');
    const preview = document.querySelector("[data-ticket-preview]");
    return {
      backlog: lane("Backlog"), todo: lane("To do"),
      start: [grip.x + grip.width / 2, grip.y + grip.height / 2],
      lower: [second.x + 30, second.y + second.height * .75],
      gap: [firstToDo.x + 40, (firstToDo.bottom + box('[data-ticket="UI-104"]').top) / 2],
      top: box("[data-lane]").top, focus: document.activeElement.dataset.grip,
      marker: document.querySelector("[data-destination]")?.closest("[data-lane]").dataset.lane,
      preview: preview?.dataset.ticketPreview, rotation: preview && getComputedStyle(preview).rotate,
      message: document.querySelector("main [role=status]").innerText,
    };
  });
}

async function drag(p, state, [x, y], check) {
  const move = (x, y) => p.mouse.move(x, y, { label: "Move ticket to slot" });
  const [left, top] = state.start;
  await move(left, top);
  await p.mouse.down({ label: "Lift first backlog ticket" });
  try {
    await move(left + 12, top + 8);
    await move(x - 1, y);
    await move(x, y);
    await settle(p);
    const current = await inspect(p);
    assert.equal(current.preview, "UI-100", JSON.stringify({ state, current }));
    await check(current);
  } finally {
    await p.mouse.up({ label: "Release the dragged ticket" });
    await settle(p);
  }
  return inspect(p);
}

// Run on a dedicated local preview. All data changes are page-scoped.
export async function verifyBoardDrag(p, screenshotDir) {
  const key = "fanoquench-ui:appearance:v1";
  const original = await p.evaluate(k => localStorage.getItem(k), key);
  const url = new URL("/project-board", await p.url()).href;
  const report = [];
  const load = async () => {
    await p.goto(url);
    await p.waitForFunction(() => !!document.querySelector('[role="status"][aria-live]'));
    await p.evaluate(async () => { await document.fonts.ready; });
    await settle(p);
    await p.snapshot({ scope: "full_page" });
    return inspect(p);
  };
  const setViewport = (width, height) => p.cdp("Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 1, mobile: false });
  try {
    await setViewport(1440, 1050);
    for (const preset of presetIds) {
      for (const motion of ["normal", "reduced"]) {
        const data = { preset, mode: motion === "normal" ? "light" : "dark", density: "comfortable",
          fontSize: "default", motion, accent: { kind: "default" } };
        await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, data]);
        const initial = await load();
        assert.equal(await p.evaluate(() => document.documentElement.dataset.fanoquenchUiPreset), preset);
        const cross = await drag(p, initial, initial.gap, async current => {
          assert.equal(current.top, initial.top);
          assert.equal(current.marker, "To do");
          assert.match(current.message, /Position 2/);
          const reduced = motion === "reduced" || await p.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
          assert.equal(current.rotation === "none", reduced);
          if (screenshotDir) await p.screenshot({ path: screenshotDir + "/drag-" + preset + "-" + motion + ".png" });
        });
        assert.deepEqual(cross.todo, ["UI-103", "UI-100", "UI-104", "UI-105"]);
        assert.equal(cross.top, initial.top);
        assert.equal(cross.preview, undefined);
        const fresh = await load();
        const swap = await drag(p, fresh, fresh.lower, current => assert.equal(current.marker, "Backlog"));
        assert.deepEqual(swap.backlog, ["UI-101", "UI-100", "UI-102"]);
        assert.equal(swap.top, initial.top);
        await p.snapshot({ scope: "full_page" });
        await p.focus('[data-grip="UI-100"]');
        for (const command of ["Space", "ArrowRight", "Escape"]) await p.keyboard.press(command);
        await settle(p);
        assert.deepEqual((await inspect(p)).backlog, swap.backlog);
        for (const command of ["Enter", "ArrowRight", "End", "Enter"]) await p.keyboard.press(command);
        await settle(p);
        const committed = await inspect(p);
        assert.equal(committed.todo.at(-1), "UI-100");
        assert.equal(committed.focus, "UI-100");
        report.push([preset, motion]);
      }
    }
    await setViewport(1440, 570);
    const initial = await load();
    const cancelled = await drag(p, initial, [initial.gap[0], 540], async () => {
      await p.waitForFunction(() => document.querySelector("[data-slot=shell-content]").scrollTop > 25, undefined, { timeout: 4000 });
      await p.keyboard.press("Escape");
    });
    assert.deepEqual(cancelled.backlog, initial.backlog);
    return report;
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v), [key, original]);
    await p.reload();
  }
}
