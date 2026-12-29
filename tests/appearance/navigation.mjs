import assert from "node:assert/strict";

// Use on the local Sidebar documentation page in a dedicated ego-lite task space.
export async function verifyNavigation(page) {
  const snapshot = () => page.snapshot({ scope: "full_page" });
  async function click(selector) {
    await snapshot();
    await page.click(selector, { timeout: 5000 });
  }
  const radio = label => click('role:radio[name="' + label + '"]');
  const button = label => click('css:button[aria-label="' + label + '"]');
  const mode = async expected => page.waitForFunction(value =>
    document.querySelector("[data-slot=navigation-layout]")?.dataset.mode === value, expected, { timeout: 5000 });
  const selected = label => page.waitForFunction(name =>
    document.querySelector("[data-slot=navigation-layout] h3")?.textContent === name, label, { timeout: 5000 });
  const routes = { Left: "vertical", Top: "horizontal", Mixed: "mixed", Double: "double", Grouped: "grouped" };
  const viewport = width => page.cdp("Emulation.setDeviceMetricsOverride", {
    width, height: 900, deviceScaleFactor: 1, mobile: false,
  });
  const initial = await page.evaluate(() => ["Design style", "Appearance"].map(label =>
    document.querySelector('[aria-label="' + label + '"] [data-selected]')?.textContent.trim()));
  const result = { desktop: 0, mobile: 0 };
  try {
    await viewport(1440);
    await button("Reset preview");
    await mode("vertical");
    await radio("Active");
    await page.fill('css:input[placeholder="Search navigation"]', "invit");
    await button("Invitations");
    await selected("Invitations");
    await button("Collapse navigation");
    await snapshot();
    await page.focus('css:button[aria-label="Support"]');
    await page.keyboard.press("Enter");
    await page.waitForSelector('css:[role=dialog][aria-label="Support"]');
    await page.keyboard.press("Escape");
    await page.waitForSelector('css:[role=dialog][aria-label="Support"]', { state: "hidden" });
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Support");
    await button("Expand navigation");
    await radio("Top");
    await button("Support");
    await button("Archive");
    await selected("Archive");
    for (const style of ["BoardUI", "Ant", "Semi"]) {
      await radio(style);
      for (const theme of ["Light", "Dark"]) {
        await radio(theme);
        await page.waitForFunction(([preset, dark]) => document.documentElement.dataset.boarduiPreset === preset &&
          document.documentElement.classList.contains("dark") === dark, [style.toLowerCase(), theme === "Dark"]);
        for (const [name, layout] of Object.entries(routes)) {
          await radio(name);
          await mode(layout);
          const state = await page.evaluate(() => {
            const frame = document.querySelector("[data-slot=navigation-layout]");
            return {
              page: frame.querySelector("h3")?.textContent,
              count: frame.querySelectorAll("section li").length,
              sidebar: !!frame.querySelector("aside"),
              menus: frame.querySelectorAll("nav").length,
              fits: frame.scrollWidth <= frame.clientWidth + 1,
            };
          });
          assert.deepEqual(state, { page: "Archive", count: 2, sidebar: layout !== "horizontal",
            menus: ["double", "mixed"].includes(layout) ? 2 : 1, fits: true }, style + " " + theme + " " + name);
          result.desktop++;
        }
      }
      await viewport(375);
      await mode("drawer");
      for (const name of Object.keys(routes)) {
        await radio(name);
        await button("Open Workspace navigation");
        await page.waitForSelector("css:[role=dialog]");
        assert.ok(await page.evaluate(() => window.innerWidth === 375 &&
          !!document.querySelector('[role=dialog] [aria-current=page][aria-label=Archive]') &&
          document.querySelector("[data-slot=catalog-stage]").scrollWidth <= document.querySelector("[data-slot=catalog-stage]").clientWidth + 1));
        await page.keyboard.press("Escape");
        await page.waitForSelector("css:[role=dialog]", { state: "hidden" });
        result.mobile++;
      }
      await button("Open Workspace navigation");
      await button("Inbox");
      await selected("Inbox");
      await page.waitForSelector("css:[role=dialog]", { state: "hidden" });
      await viewport(1440);
      await mode("grouped");
      await button("Archive");
      await selected("Archive");
      console.log(style, result);
    }
    return result;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    for (const name of initial.filter(Boolean)) await radio(name);
  }
}
