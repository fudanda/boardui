import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";
import { presetIds } from "../../styles/presets/presets.ts";

export const routes = ["/hr", "/finance", "/calendar", "/ai-chat", "/multi-agent", "/ai-profile", "/image-studio", "/medical-profile"];
export const existing = ["/", "/dashboard", "/marketing", "/charts", "/project-board", "/ai-workbench",
  "/settings", "/settings/account", "/settings/company", "/settings/integrations", "/settings/notifications",
  "/settings/people", "/settings/support", "/components", "/login", "/signup"];
export const pilots = ["/style-pilot", "/style-pilot/base",
  "/style-pilot/grid", "/style-pilot/members"];

const viewport = (p, width, height) => p.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
const look = "fanoquench-ui:appearance:v1";
export async function survey(p, paths, preset, mode, width, directory) {
  const origin = new URL(await p.url()).origin;
  const previous = await p.evaluate(key => localStorage.getItem(key), look);
  const results = [];
  try {
    assert.ok(presetIds.includes(preset));
    await viewport(p, width, width < 600 ? 900 : 1020);
    const options = { preset, mode, motion: "reduced", fontSize: mode === "light" ? "default" : "large",
      density: mode === "light" ? "comfortable" : "compact", accent: { kind: "default" } };
    await p.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [look, options]);
    for (const path of paths) {
      await p.goto(origin + path, { timeout: 65000 });
      await p.evaluate(async () => { await document.fonts.ready; });
      await settle(p);
      const data = await p.evaluate(() => {
        const html = document.documentElement;
        return [html.dataset.fanoquenchUiPreset, html.classList.contains("dark"), html.scrollWidth - innerWidth,
          document.body.innerText.length, document.body.innerText.includes("Application error:") || document.title.startsWith("404"),
          [...document.images].filter(i => i.complete && !i.naturalWidth && i.src.startsWith(location.origin)).map(i => i.pathname || i.src)];
      });
      const [style, dark, overflow, size, error, broken] = data;
      if (style !== preset || dark !== (mode === "dark") || overflow > 2 || size < 15 || error || broken.length) results.push([path, data]);
      if (directory) await p.screenshot({ path: directory + "/m514-" + preset + "-" + mode + "-" + width + "-" +
        (path.slice(1).replaceAll("/", "-") || "index") + ".png" });
    }
    return { count: paths.length, issues: results };
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v), [look, previous]);
    await p.reload();
  }
}

export async function verifyAttachments(p, root) {
  await p.goto(new URL("/ai-chat", await p.url()).href);
  await settle(p);
  const snap = () => p.snapshot({ scope: "full_page" });
  await snap();
  const chooser = p.waitForFileChooser({ timeout: 6000 });
  await p.click('role:button[name="Attach files"]');
  await (await chooser).setFiles([root + "/README.md", root + "/AGENTS.md"]);
  await p.waitForSelector('button[aria-label="Remove README.md"]');
  await snap();
  await p.click('button[aria-label="Remove README.md"]');
  await p.waitForFunction(() => document.querySelector('[data-slot="studio-composer"]').innerText.includes("100%"));
  const text = await p.evaluate(() => document.querySelector('[data-slot="studio-composer"]').innerText);
  assert.doesNotMatch(text, /README.md/);
  assert.match(text, /AGENTS.md/);
  await snap();
  await p.click('role:button[name="Send"]');
  await p.waitForFunction(() => document.querySelector("main").innerText.includes("Attached · AGENTS.md"));
  await snap();
  await p.click('role:button[name="Stop"]');
}

// On an isolated local preview. No site data is cleared globally.
export async function verifyExpansion(p, paths = routes, width = 1440) {
  const origin = new URL(await p.url()).origin;
  const snap = () => p.snapshot({ scope: "full_page" });
  const click = async selector => { await snap(); await p.click(selector, { timeout: 3000 }); await settle(p); };
  const button = name => click('role:button[name="' + name + '"]');
  const choose = async (label, value) => {
    if (label === "Department") {
      await click('button[data-slot="select-trigger"]:has-text("' + (value === "Labs" ? "All teams" : "Labs") + '")');
    } else await click('role:button[name*="' + label + '"]');
    await click('role:option[name="' + value + '"]');
  };
  const type = async (label, value) => {
    await snap();
    await p.fill('role:textbox[name="' + label + '"]', value);
    await settle(p);
  };
  const read = () => p.evaluate(() => document.querySelector("main").innerText);
  const check = async pattern => assert.match(await read(), pattern);
  const wait = text => p.waitForFunction(text => document.querySelector("main").innerText.includes(text), text, { timeout: 8500 });
  const result = [];
  const keys = ["fanoquench-ui:agent:v1", "fanoquench-ui:group-chat:v1"];
  const previous = await p.evaluate(keys => keys.map(k => localStorage.getItem(k)), keys);
  assert.ok(previous.every(v => v === null), "Use a fresh local preview with no existing agent or group history");
  try {
    await viewport(p, width, 940);
    for (const path of paths) {
      await p.goto(origin + path);
      await settle(p);
      console.log("Checking", path);
      if (path === "/hr") {
        await choose("Department", "Labs");
        await check(/No employees/);
        await choose("Department", "Design");
        await choose("HR period", "3 months");
        await click('role:radio[name="Office"]');
        await choose("Employees filter", "Departed");
        await type("Search Employees", "No match here");
        await check(/No matching records/);
        await button("Reset");
        await click('button:has-text("Interviews")');
        await check(/of applicants/);
      } else if (path === "/finance") {
        for (const span of [7, 14, 31, 7]) {
          await click('role:radio[name="' + span + ' days"]');
          assert.equal(await p.evaluate(() => document.querySelectorAll('section[aria-label="Sankey chart"]').length), 1);
        }
        await check(/21 records/);
        await choose("Transactions filter", "Income");
        await check(/7 records/);
        await choose("Inspect flow", "Cash flow → Cloud");
        await check(/of total flow/);
        await click('button[aria-label^="Dec 26 ·"]');
        await check(/Dec 26/);
        await click('role:radio[name="Dots"]');
        await choose("Holding", "Dawn");
        await check(/Risk 8%/);
      } else if (path === "/calendar") {
        await button("Dec 15, 2026 · 4 events");
        await click('[role="dialog"] button[aria-label="Product review · 11:00"]');
        await button("Join demo");
        await p.waitForSelector('[role="dialog"] [role="status"]');
        await p.keyboard.press("Escape");
        await settle(p);
        await button("Next month");
        await click('role:radio[name="Agenda"]');
        await check(/Year-end break/);
        await button("New event");
        await type("Event name", "Regression event");
        await button("Save event");
        await check(/Regression event/);
        await click('button[aria-label="Regression event · 10:00"]');
        await button("Remove");
        await button("Confirm removal");
        assert.doesNotMatch(await read(), /Regression event/);
      } else if (path === "/ai-chat") {
        await type("Message", "Draft one");
        await click('role:row[name="Plan comparison"]');
        await check(/pricing card/);
        await click('role:radio[name="Preview"]');
        await check(/Compare plans/);
        await click('role:row[name="Storefront hero"]');
        assert.equal(await p.evaluate(() => document.querySelector('main div:not([hidden]) > [data-slot="studio-composer"] textarea')?.value ??
          document.querySelector("main textarea").value), "Draft one");
        await click('role:button[name*="Model Atlas"]');
        await button("Nova");
        await button("Nova Mini");
        await button("Composer options");
        await button("Web search");
        await button("Send");
        await wait("5 sample pages");
        await click('summary:has-text("Web search")');
        await click('summary:has-text("react.dev")');
        assert.equal(await p.evaluate(() => document.querySelectorAll('main a[href^="https://react.dev"]').length), 2);
        await type("Message", "/rev");
        await button("/review");
        await button("Send");
        await button("Stop");
        await check(/Stopped/);
        await button("Branch chat");
        await check(/Branch 4/);
      } else if (path === "/multi-agent") {
        await button("Enable Documents");
        await button("Save in browser");
        await type("Message", "Launch brief");
        await button("Send");
        await click('role:row[name="Direct message"]');
        await type("Message", "Different brief");
        await button("Send");
        await wait("small pilot");
        assert.doesNotMatch(await read(), /Launch brief/);
        await click('role:row[name="Launch room"]');
        await wait("previous cohort");
        await button("Lena");
        await check(/previous cohort/);
        await p.reload();
        await wait("Launch brief");
        await check(/previous cohort/);
        await button("Remove saved copy");
      } else if (path === "/ai-profile") {
        await button("Edit agent");
        await type("Agent name", "Discarded");
        await button("Cancel");
        assert.doesNotMatch(await read(), /Discarded/);
        await button("Edit agent");
        await type("Agent name", "Pilot");
        await choose("Shape", "Gem");
        await button("Save agent");
        await check(/Pilot/);
        for (let i = 0; i < 10; i++) await button("Previous month");
        await check(/Feb 2026/);
        assert.equal(await p.evaluate(() => document.querySelectorAll('button[aria-label^="Feb "]').length), 28);
        await button("Feb 1 · 0 tokens");
        await check(/Idle/);
        await p.goto(origin + "/multi-agent");
        await wait("Pilot");
      } else if (path === "/image-studio") {
        await type("Image prompt", "Golden rain");
        await button("Generate sample");
        await click('role:radio[name="Editorial"]');
        assert.doesNotMatch(await read(), /Golden rain/);
        await type("Image prompt", "Cancel this");
        await button("Generate sample");
        await button("Cancel generation");
        await click('role:radio[name="Exploration"]');
        await p.waitForSelector('button[aria-label="View Golden rain"]', { timeout: 9000 });
        await button("Reuse");
        assert.equal(await p.evaluate(() => document.querySelector("main textarea").value), "Golden rain");
        assert.match(await p.evaluate(() => document.querySelector("main a[download]").pathname), /^\/carousel\/.+\.webp$/);
      } else if (path === "/medical-profile") {
        await click('button:has-text("Mark reviewed") >> nth=0');
        await check(/Undo/);
        await button("Dec 16, 2026");
        await click('section[aria-label="Steps chart"] button[aria-label="Next"]');
        await check(/No score/);
        await click('button:has-text("Ari Reed")');
        await click('role:option[name="Liv Wong"]');
        await check(/Selected · Dec 15, 2026/);
        assert.doesNotMatch(await read(), /Undo|No score/);
        await button("Open Maya Li");
        await check(/Maya Li · December/);
      }
      result.push(path);
    }
    return result;
  } finally {
    await p.goto(origin + "/hr");
    await p.evaluate(keys => keys.forEach(k => localStorage.removeItem(k)), keys);
    await p.cdp("Emulation.clearDeviceMetricsOverride");
  }
}
