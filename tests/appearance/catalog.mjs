import assert from "node:assert/strict";

// Run inside an ego-browser TaskSpace on the local production preview.
export async function verifyCatalog(page, { start = 0, end = 106 } = {}) {
  const origin = new URL(await page.url()).origin;
  await page.goto(origin + "/components");
  const { paths, external, previews } = await page.evaluate(() => {
    const links = [...document.querySelectorAll("main a")].filter(a => a.pathname.startsWith("/components/"));
    return {
      paths: [...new Set(links.filter(a => a.origin === location.origin).map(a => a.pathname))],
      external: links.filter(a => a.origin !== location.origin).map(a => a.pathname).sort(),
      previews: document.querySelectorAll('article button[aria-label^="Preview "]').length,
    };
  });
  assert.equal(paths.length, 106);
  assert.equal(previews, 45);
  assert.deepEqual(external, ["/components/places-map", "/components/places-map-chat", "/components/weather", "/components/weather-chat"]);
  const failures = [];
  for (const path of paths.slice(start, end)) {
    await page.goto(origin + path);
    await page.waitForFunction(() => !!document.querySelector('[role=tab][aria-selected=true]') &&
      document.fonts.status === "loaded", undefined, { timeout: 5000 });
    const issues = await page.evaluate(async () => {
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
      if (document.querySelectorAll('main a[href^="https://www.boardui.com/components/"][target="_blank"]').length !== 1) {
        errors.push("Official docs link");
      }
      return errors;
    });
    if (issues.length) failures.push({ path, issues });
  }
  assert.deepEqual(failures, []);
  return paths.slice(start, end).length;
}
