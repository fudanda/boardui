import assert from "node:assert/strict";
import { COMPONENT_SECTIONS, localEntries } from "../../components/application/docs/components-index.ts";
import { examples } from "../../components/application/app-shell/local-examples.ts";

// Run inside an ego-browser TaskSpace on the local production preview.
export async function verifyCatalog(page, { start = 0, end = localEntries.length } = {}) {
  const origin = new URL(await page.url()).origin;
  await page.goto(origin + "/components");
  const { paths, external, previews } = await page.evaluate(() => {
    const links = [...document.querySelectorAll("main a")].filter(a => a.pathname.startsWith("/components/"));
    return {
      paths: [...new Set(links.filter(a => a.origin === location.origin).map(a => a.pathname))],
      external: links.filter(a => a.origin !== location.origin).map(a => a.pathname).sort(),
      previews: document.querySelectorAll('article button[aria-label^="Preview "],article button[aria-label^="预览 "]').length,
    };
  });
  assert.deepEqual([...paths].sort(), localEntries.map(entry => entry.href).sort());
  assert.equal(previews, localEntries.filter(entry => entry.tier === "pro").length);
  assert.deepEqual(external, ["/components/places-map", "/components/places-map-chat", "/components/weather", "/components/weather-chat"]);
  const failures = [];
  for (const path of paths.slice(start, end)) {
    // Template previews also wait for the embedded route to compile on a cold dev server.
    await page.goto(origin + path, { timeout: 60000 });
    await page.waitForFunction(() => !!document.querySelector('[role=tab][aria-selected=true]') &&
      document.fonts.status === "loaded", undefined, { timeout: 5000 });
    const enterprise = COMPONENT_SECTIONS.find(section => section.title === "Enterprise components").entries
      .some(entry => entry.href === path) || !!examples[path.slice("/components/".length)]?.[0].startsWith("/enterprise/");
    const issues = await page.evaluate(async ({ enterprise, path }) => {
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      const stage = document.querySelector("[data-slot=catalog-stage]");
      const scroller = document.querySelector("[data-slot=shell-content]");
      const frame = stage?.querySelector("iframe");
      const errors = [];
      if (!stage || !scroller || !document.querySelector("pre") || document.body.innerText.includes("Application error")) {
        return ["Missing preview or documentation"];
      }
      if (frame && (!frame.contentDocument?.body.innerText.trim() || frame.contentDocument.body.innerText.includes("Application error"))) {
        errors.push("Missing template");
      }
      if (stage.scrollWidth > stage.clientWidth + 1 || scroller.scrollWidth > scroller.clientWidth + 1) errors.push("Overflow");
      if (!stage.firstElementChild || stage.firstElementChild.getBoundingClientRect().height < 1) errors.push("Empty stage");
      // The base upload control links to the same local workflow as the enterprise file components.
      const upload = path === "/components/file-upload";
      if (upload && !document.querySelector('main a[href="/enterprise/files"]')) errors.push("File management link");
      if (document.querySelectorAll('main a[href^="https://www.boardui.com/components/"][target="_blank"]').length !== (enterprise || upload ? 0 : 1)) {
        errors.push("Official docs link");
      }
      return errors;
    }, { enterprise, path });
    if (issues.length) failures.push({ path, issues });
  }
  assert.deepEqual(failures, []);
  return paths.slice(start, end).length;
}
