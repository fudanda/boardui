// Hover needs real pointer movement in ego-lite, including a leave between previews.
export async function pointerActions(p, options) {
  const { tests, preset, mode, lang, width } = options;
  const records = [];
  const stage = "[data-slot=catalog-stage]";
  await p.evaluate(({ preset, mode, lang }) => window.matrix.configure(preset, mode, lang), options);
  try {
    for (const i of tests) {
      const [slug, variant] = await p.evaluate(i => {
        window.matrix.mount(i);
        return window.matrix.cases[i];
      }, i);
      const revenue = slug === "revenue-chart-card";
      const record = { i, slug, variant, preset, mode, lang, width, action: "hover" };
      records.push(record);
      try {
        await p.mouse.move(2, 5, { label: "Leave previous preview" });
        await p.snapshot({ scope: "full_page" });
        const selector = stage + (revenue ? " svg.recharts-surface" : " button >> nth=0");
        await p.waitForSelector(selector, { timeout: 3000 });
        const viewport = await p.evaluate(() => {
          const root = document.documentElement;
          const area = document.querySelector("[data-slot=catalog-stage]");
          const overflow = Math.max(...[root, area, document.querySelector("[data-slot=shell-content]")]
            .map(x => x.scrollWidth - x.clientWidth));
          return { width: innerWidth, preset: root.dataset.fanoquenchUiPreset, lang: root.lang, overflow,
            mode: root.classList.contains("dark") ? "dark" : "light",
            title: area.querySelector("p")?.innerText };
        });
        if (viewport.width !== width || viewport.preset !== preset || viewport.lang !== lang || viewport.mode !== mode) {
          throw Error("wrong environment");
        }
        if (viewport.overflow > 1) record.overflow = viewport.overflow;
        if (slug === "color-picker" || slug === "multi-tree-select") {
          await p.click(selector);
          await p.waitForSelector("[role=dialog]");
          await p.snapshot({ scope: "full_page" });
          if (slug === "color-picker") {
            record.action = "change color";
            await p.fill("[role=dialog] [role=textbox]", "5D6879");
            await p.keyboard.press("Tab");
            await p.waitForFunction(() =>
              document.querySelector("[data-slot=color-trigger] [role=img]")?.style.backgroundColor === "rgb(93, 104, 121)");
            record.control = await p.evaluate(() => document.querySelector("[role=dialog] [role=textbox]").value);
          } else {
            record.action = "choose item";
            const row = "[role=dialog] [role=row][data-key=qa]";
            record.control = await p.evaluate(row => document.querySelector(row).ariaLabel, row);
            await p.click(row);
            // Narrow previews fold trailing tags into the overflow counter.
            await p.waitForFunction(row => {
              const area = document.querySelector("[data-slot=catalog-stage]");
              return document.querySelector(row + " input")?.checked && area.querySelector("button").innerText.endsWith("4");
            }, row, { timeout: 2000 });
          }
          const delta = await p.evaluate(() => Math.max(...[document.documentElement,
            document.querySelector("[data-slot=catalog-stage]"), document.querySelector("[role=dialog]")]
            .map(node => node.scrollWidth - node.clientWidth)));
          if (delta > 1) record.overflow = delta;
          continue;
        }
        await p.hover(selector, { timeout: 3000 });
        await p.waitForFunction(({ revenue, title }) => {
          if (revenue) return document.querySelector("[data-slot=catalog-stage] p")?.innerText !== title;
          const tip = document.querySelector("[role=tooltip]");
          if (!tip?.innerText.trim() || tip.hasAttribute("data-exiting")) return false;
          const rect = tip.getBoundingClientRect();
          return rect.width > 0 && rect.left >= -1 && rect.right <= innerWidth + 1;
        }, { revenue, title: viewport.title }, { timeout: 2400 });
        record.control = await p.evaluate(chart => document.querySelector(chart ?
          "[data-slot=catalog-stage] p" : "[role=tooltip]").innerText.slice(0, 55), revenue);
      } catch (error) {
        record.error = error.message.slice(0, 120);
      }
    }
  } finally {
    await p.evaluate(() => window.matrix.mount(null));
  }
  return records;
}
