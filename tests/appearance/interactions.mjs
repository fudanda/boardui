import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

async function waitForPortal(p, slot) {
  // React Aria mounts an initially clipped portal while waiting for the virtual keyboard.
  await p.waitForFunction(slot => {
    let node = document.querySelector("[data-slot=" + slot + "]");
    if (!node) return false;
    for (; node; node = node.parentElement) {
      if (node.style.clip || node.hasAttribute("data-entering") || getComputedStyle(node).opacity === "0") return false;
    }
    return true;
  }, slot, { timeout: 4500 });
  await settle(p);
}

async function dismiss(p, slot) {
  await p.keyboard.press("Escape");
  await p.waitForFunction(slot => !document.querySelector("[data-slot=" + slot + "]"), slot, { timeout: 3000 });
  await settle(p);
}

export async function verifyPortals(p) {
  await p.snapshot({ scope: "full_page" });
  await p.click("[data-example=command-palette] button");
  await dismiss(p, "command-dialog");
  for (const [name, trigger, slot, key] of [
    ["context-menu", "button", "context-menu", "Shift+F10"],
    ["combobox", '[aria-label="显示建议"]', "combobox-content"],
    ["command-palette", "button", "command-dialog"],
    ["drawer", "button", "drawer-panel"],
    ["popover", "button", "popover"],
    ["date-picker", "[data-slot=date-range-trigger]", "date-content", "Enter"],
    ["color-picker", "button", "color-picker"],
  ]) {
    const selector = "[data-example=" + name + "] " + trigger;
    if (key) {
      await p.focus(selector);
      await settle(p);
      await p.keyboard.press(key);
    } else await p.click(selector);
    await waitForPortal(p, slot);
    const preset = await p.evaluate(() => document.documentElement.dataset.boarduiPreset);
    await p.keyboard.press("Alt+Shift+s");
    await waitForPortal(p, slot);
    assert.notEqual(await p.evaluate(() => document.documentElement.dataset.boarduiPreset), preset);
    if (name === "date-picker") {
      const gap = await p.evaluate(() => {
        const overlay = document.querySelector("[data-slot=date-content]");
        const box = overlay.getBoundingClientRect();
        const trigger = document.querySelector("[data-slot=date-range-trigger]").getBoundingClientRect();
        return overlay.dataset.placement === "top" ? trigger.top - box.bottom : box.top - trigger.bottom;
      });
      assert.ok(Math.abs(gap - 4) <= 1, "date gap " + gap);
    }
    await dismiss(p, slot);
    assert.equal(await p.evaluate(() => document.activeElement.closest("article")?.dataset.example), name);
    console.log(name, "open, switch, dismiss, focus");
  }
  await p.focus("[data-example=popover] button");
  await p.keyboard.press("Tab");
  await waitForPortal(p, "tooltip");
  await dismiss(p, "tooltip");
}

export async function verifyInputs(p) {
  await p.snapshot({ scope: "full_page" });
  await p.click("[data-example=number-field] [slot=increment]");
  await p.click("[data-example=search-field] button");
  await p.focus("[data-slot=otp-digit] >> nth=0");
  await p.keyboard.type("1234");
  await p.focus("[data-slot=token-editor]");
  await settle(p);
  await p.keyboard.press("Shift+2");
  await waitForPortal(p, "token-item");
  await p.keyboard.press("Enter");
  await settle(p);
  const values = () => p.evaluate(() => [
    document.querySelector("[data-example=number-field] input").value,
    document.querySelector("[data-example=search-field] input").value,
    [...document.querySelectorAll("[data-slot=otp-digit]")].map(e => e.value).join(""),
    document.querySelectorAll("[data-slot=token-editor] [data-token-id]").length,
  ]);
  assert.deepEqual(await values(), ["9", "", "1234", 1]);
  await p.keyboard.press("Alt+Shift+s");
  await settle(p);
  assert.deepEqual(await values(), ["9", "", "1234", 1]);
  await p.keyboard.press("Control+z");
  await settle(p);
  assert.deepEqual(await values(), ["9", "", "1234", 0]);
  await p.keyboard.press("Control+Shift+z");
  await settle(p);
  assert.deepEqual(await values(), ["9", "", "1234", 1]);

  // Local demo only. No file I/O and no network upload.
  const drop = name => p.evaluate(name => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["local example"], name));
    const el = document.querySelector("[data-slot=file-upload]");
    for (const type of ["dragover", "drop"]) {
      el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }));
    }
  }, name);
  await drop("sample.txt");
  await p.waitForFunction(() => document.querySelector("[data-slot=file-upload]").innerText.includes("Only"));
  await drop("sample.pdf");
  for (const phase of ["uploading", "complete", "idle"]) {
    await p.waitForFunction(phase => document.querySelector("[data-slot=file-upload]").dataset.phase === phase,
      phase, { timeout: 6000 });
    if (phase === "uploading") await p.keyboard.press("Alt+Shift+s");
  }

  await p.click("[data-example=toast] button");
  await p.click("[data-example=toast] button");
  await p.waitForFunction(() => document.querySelectorAll("[data-slot=notification-viewport] [data-slot=notification]").length === 2,
    undefined, { timeout: 2500 });
  await p.click("[data-example=tree-view] [data-slot=tree-disclosure]");
  await p.waitForFunction(() => document.querySelector("[data-slot=tree-item]").getAttribute("aria-expanded") === "false",
    undefined, { timeout: 2500 });
  await p.click("[data-example=accordion] button >> nth=0");
  await p.click("[data-example=tag-group] [slot=remove] >> nth=0");
  await settle(p);
  assert.deepEqual(await p.evaluate(() => [
    document.querySelector("[data-example=accordion] button").getAttribute("aria-expanded"),
    document.querySelectorAll("[data-example=tag-group] [data-slot=tag]").length,
  ]), ["true", 2]);
  console.log("Inputs, token history, simulated upload, toasts, tree, accordion and tags passed");
}
