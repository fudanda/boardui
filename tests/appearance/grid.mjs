import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

export async function verifyGrid(p) {
  await p.snapshot({ scope: "full_page" });
  await p.click('loc=role:button[name="恢复默认外观"]');
  await settle(p);
  const cell = '[data-grid-cell="104:0"]';
  const input = cell + " input";
  const key = async k => {
    await p.keyboard.press(k);
    await settle(p);
  };
  const scroll = async top => {
    await p.evaluate(top => { document.querySelector("[data-grid-scroll]").scrollTop = top; }, top);
    await settle(p);
  };
  const state = () => p.evaluate(() => {
    const body = document.querySelector("[data-grid-scroll]");
    const grid = document.querySelector("[data-data-grid]");
    const editor = body.querySelector('[data-grid-cell="104:0"] input');
    return {
      preset: document.documentElement.dataset.fanoquenchUiPreset,
      pitch: Number(grid.dataset.rowHeight),
      top: body.scrollTop,
      changes: Number(document.querySelector("[data-grid-changes]").value),
      undo: !document.querySelector('[aria-label="Undo edit"]').disabled,
      selection: editor && [editor === window.gridDraft, editor === document.activeElement,
        editor.selectionStart, editor.selectionEnd, editor.value],
      error: grid.innerText.includes("Account cannot be empty."),
      value: body.querySelector('[data-grid-cell="104:0"]')?.innerText,
      active: grid.querySelector('[data-grid-cell][aria-selected="true"]')?.dataset.gridCell,
    };
  });
  await scroll(4400);
  await p.waitForSelector(cell);
  const original = (await state()).value;
  await p.dblclick(cell);
  await p.fill(input, "项目草稿-104");
  await p.evaluate(() => {
    window.gridDraft = document.activeElement;
    window.gridDraft.setSelectionRange(1, 4);
  });
  for (const [shortcut, preset, pitch, top] of [
    ["d", "fanoquench-ui", 36, 3600], ["s", "ant", 36, 3600],
    ["s", "semi", 36, 3600], ["d", "semi", 44, 4400], ["s", "fanoquench-ui", 44, 4400],
  ]) {
    await key("Alt+Shift+" + shortcut);
    const s = await state();
    assert.deepEqual([s.preset, s.pitch, s.top, s.changes, s.undo], [preset, pitch, top, 0, false]);
    assert.deepEqual(s.selection, [true, true, 1, 4, "项目草稿-104"]);
  }
  await scroll(16000);
  assert.equal((await state()).selection[0], true);
  await scroll(4400);
  await key("Enter");
  assert.equal((await state()).changes, 1);
  assert.equal((await state()).value, "项目草稿-104");
  await key("Control+z");
  assert.equal((await state()).changes, 2);
  assert.equal((await state()).undo, false);
  assert.equal((await state()).value, original);
  await p.dblclick(cell);
  await p.fill(input, "");
  await key("Enter");
  await key("Alt+Shift+d");
  assert.equal((await state()).error, true);
  await key("Escape");
  assert.equal((await state()).changes, 2);
  assert.equal((await state()).value, original);
  await p.dblclick(cell);
  await p.fill(input, "真实失焦");
  await p.click('button[aria-label="Row density"]');
  await settle(p);
  await p.snapshot();
  await p.click('loc=role:button[name="Comfortable"]');
  await settle(p);
  const blur = await state();
  assert.deepEqual([blur.changes, blur.value, blur.pitch, blur.top], [3, "真实失焦", 44, 4400]);
  await p.click('loc=role:button[name="Follow global"]');
  await settle(p);
  assert.equal((await state()).pitch, 36);
  await key("Escape");
  await p.click(cell);
  await key("PageDown");
  assert.equal((await state()).active, "115:0");
  await key("PageUp");
  assert.equal((await state()).active, "104:0");
  await key("Control+End");
  await key("Alt+Shift+d");
  assert.equal((await state()).active, "9999:6");
  await key("Control+Home");
  assert.equal((await state()).active, "0:0");
  assert.equal((await state()).top, 0);
  await p.click('loc=role:button[name="Account"]');
  await settle(p);
  await p.click('[data-grid-cell="3:0"]');
  await key("Shift+ArrowDown");
  const sortedSelection = () => p.evaluate(() => [
    document.querySelector('[role=columnheader][aria-colindex="2"]').ariaSort,
    ...Array.from(document.querySelectorAll('[data-grid-cell][aria-selected=true]'), e => e.innerText),
  ]);
  const selection = await sortedSelection();
  assert.equal(selection.length, 3);
  assert.equal(selection[0], "ascending");
  for (const shortcut of ["s", "d", "s", "d", "s"]) {
    await key("Alt+Shift+" + shortcut);
    assert.deepEqual(await sortedSelection(), selection);
    assert.equal((await state()).top, 0);
    assert.equal((await state()).changes, 3);
  }
  console.log("Grid draft, scroll anchor, validation, single submit, undo, blur, local density and navigation passed");
}

export async function verifyTable(p) {
  await p.snapshot({ scope: "full_page" });
  await p.click('loc=role:button[name="恢复默认外观"]');
  await settle(p);
  const row = () => p.evaluate(() => document.querySelector("[data-slot=data-table] tbody tr").offsetHeight);
  // The actions column is 32px even when the compact Select is only 24px.
  for (const [preset, normal, compact] of [["fanoquench-ui", 59, 45], ["ant", 65, 41], ["semi", 65, 45]]) {
    if (preset !== "fanoquench-ui") await p.keyboard.press("Alt+Shift+s");
    await settle(p);
    assert.equal(await p.evaluate(() => document.documentElement.dataset.fanoquenchUiPreset), preset);
    for (const height of [normal, compact]) {
      await settle(p);
      assert.equal(await row(), height);
      const actionSizes = () => p.evaluate(() => {
        const actions = document.querySelector("[data-slot=data-table] tbody tr td:last-child");
        return [...actions.querySelectorAll("button, [data-slot=skeleton]")].map(el =>
          [el.offsetWidth, el.offsetHeight, getComputedStyle(el).borderRadius]);
      });
      const size = { "fanoquench-ui": 32, ant: 28, semi: 24 }[preset];
      const radius = { "fanoquench-ui": "8px", ant: "4px", semi: "3px" }[preset];
      const expected = Array(3).fill([size, size, radius]);
      assert.deepEqual(await actionSizes(), expected);
      await p.click("text=显示加载骨架");
      await settle(p);
      assert.equal(await row(), height);
      assert.deepEqual(await actionSizes(), expected);
      await p.click("text=显示加载骨架");
      await settle(p);
      await p.keyboard.press("Alt+Shift+d");
    }
    await p.click('loc=role:radio[name="Compact"]');
    await settle(p);
    assert.equal(await row(), compact);
    await p.click('loc=role:radio[name="Follow global"]');
    await settle(p);
    assert.equal(await row(), normal);
  }
  await p.click('loc=role:button[name="恢复默认外观"]');
  await settle(p);
  console.log("Table skeleton and local override passed");
}
