import assert from "node:assert/strict";
import { examples } from "../../components/application/app-shell/local-examples.ts";
import { settle } from "./pilot.mjs";

// Isolated local demo. No account, network or clipboard operations.
export async function verifyDepth(p) {
  const origin = new URL(await p.url()).origin;
  assert.ok(await p.evaluate(() => localStorage.getItem("fanoquench-ui:group-chat:v1") === null),
    "Run on an isolated demo origin without saved conversations");
  const snapshot = () => p.snapshot({ scope: "full_page" });
  const go = async path => { await p.goto(origin + path); await settle(p); console.log("Checking", path); };
  const click = async selector => { await snapshot(); await p.click(selector,{timeout:3500}); await settle(p); };
  const button = name => click('role:button[name="' + name + '"]');
  const type = async (name,value) => {
    await snapshot(); await p.fill('role:textbox[name="' + name + '"]',value); await settle(p);
  };
  const read = () => p.evaluate(() => document.querySelector("main").innerText);
  const has = async regex => assert.match(await read(),regex);
  await go("/hr");
  await button("Add employee");
  await type("Name","Local QA");
  await button("Save");
  await type("Search Employees","Local QA");
  await has(/1 records?/);
  await button("Edit");
  await type("Salary","97000");
  await button("Save");
  await has(/97,000/);
  await button("Delete");
  await button("Delete records");
  await has(/No matching records/);
  await go("/finance");
  await button("Add transaction");
  await type("Amount (USD)","7100");
  await button("Save");
  await has(/94 records/);
  await has(/7,100/);
  await go("/medical-profile");
  await button("File a report");
  await type("Summary","Follow-up QA");
  await button("Save");
  await has(/Follow-up QA/);
  await go("/ai-chat");
  await button("Undo change");
  await has(/2 files/);
  await button("Restore change");
  await has(/3 files/);
  await button("Terminal");
  await has(/git diff/);
  await button("Maximize");
  await button("Restore");
  await button("Composer options");
  await button("Compact composer");
  await button("Guided brief");
  await has(/Build a brief/);
  await go("/multi-agent");
  await button("Create agent");
  await type("Agent name","Local helper");
  await type("Specialty","UX");
  await button("Save agent");
  await has(/Local helper/);
  await type("Message","Test");
  await button("Send");
  await p.waitForFunction(() => document.querySelector("main").innerText.includes("Reviewing this as UX"),undefined,{timeout:10000});
  await go("/image-studio");
  await button("Enlarge");
  await p.waitForSelector('[role="dialog"]');
  await p.keyboard.press("Escape");
  await settle(p);
  await click('role:radio[name="Styles"]');
  await has(/Use style/);
  await go("/components");
  await p.waitForSelector('article button[aria-label="Preview HR Management"]', { timeout: 15000 });
  assert.equal(await p.evaluate(() => document.querySelectorAll('article button[aria-label^="Preview "]').length), Object.keys(examples).length);
  await button("Preview HR Management");
  await p.waitForFunction(() => !!document.querySelector('iframe[title="HR Management · Local preview"]')?.contentDocument?.querySelector("main"));
  await p.keyboard.press("Escape");
  return "Depth flows passed";
}

// Keep appearance constant while resizing. Restore the isolated preview after each batch.
export async function matrix(p, paths, preset, mode, widths = [1366,1024,768,390,320]) {
  const origin = new URL(await p.url()).origin;
  const key = "fanoquench-ui:appearance:v1";
  const prev = await p.evaluate(k => localStorage.getItem(k),key);
  const issues = [];
  let checked = 0;
  try {
    const options = {preset,mode,density:mode==="dark"?"compact":"comfortable",
      fontSize:mode==="dark"?"large":"default",motion:"reduced",accent:{kind:"default"}};
    await p.evaluate(([key,options]) => localStorage.setItem(key,JSON.stringify(options)),[key,options]);
    for (const path of paths) {
      await p.goto(origin+path,{timeout:45000});
      await p.waitForFunction(([preset,mode]) => document.documentElement.dataset.fanoquenchUiPreset === preset &&
        document.documentElement.classList.contains("dark") === (mode==="dark"),[preset,mode]);
      await p.evaluate(async () => { await document.fonts.ready; });
      for (const width of widths) {
        await p.cdp("Emulation.setDeviceMetricsOverride",{width,height:940,deviceScaleFactor:1,mobile:false});
        await settle(p);
        const errors = await p.evaluate(() => {
          if (document.body.innerText.length < 15 || /Application error:/.test(document.body.innerText) ||
            document.title.startsWith("404")) return ["Empty or failed page"];
          const problems = [];
          if (document.documentElement.scrollWidth > innerWidth+2) problems.push("Page overflow");
          for (const el of document.querySelectorAll("main header, [data-slot=shell-content], main section, main article, main [role=radiogroup], main button, main a")) {
            // Free showcase thumbnails intentionally crop full-size examples inside the preview frame.
            if (el.parentElement?.closest(".landing-showcase-card")) continue;
            if (!el.clientWidth || el.closest('[hidden], [aria-hidden=true]')) continue;
            const rect = el.getBoundingClientRect();
            if (el.scrollWidth > el.clientWidth+2 || ((rect.right > innerWidth+1 || rect.left < -1) && !el.closest(".fanoquench-ui-table-scroller"))) {
              problems.push([el.dataset.slot ?? el.tagName,el.innerText.slice(0,22),el.clientWidth,el.scrollWidth]);
            }
          }
          return problems.slice(0,4);
        });
        checked++;
        if (errors.length) issues.push([path,width,errors]);
      }
    }
    return {preset,mode,checked,issues};
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
    await p.evaluate(([key,prev]) => prev===null?localStorage.removeItem(key):localStorage.setItem(key,prev),[key,prev]);
  }
}
