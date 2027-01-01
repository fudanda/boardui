// Executed in the fixture's browser context by ego-lite. No application state
// is touched by a test action except through the mounted controls.
export async function exercise({ tests, preset, mode, lang, width }) {
  const root = document.documentElement;
  const result = [];
  const channel = new MessageChannel();
  const tick = () => new Promise(resolve => {
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(0);
  });
  const until = async (predicate, timeout = 1600) => {
    const deadline = performance.now() + timeout;
    do {
      await tick();
      if (predicate()) return true;
      await new Promise(resolve => setTimeout(resolve, 15));
    } while (performance.now() < deadline);
    return !!predicate();
  };
  const shown = el => el.getClientRects().length && !el.closest("[hidden],[inert]");
  const all = (el, selector) => [...el.querySelectorAll(selector)].filter(shown);
  const popup = '[role=dialog],[role=alertdialog],[role=menu],[role=tooltip],[role=listbox],[role=alert],[role=status],[data-placement]';
  const attr = '[aria-expanded],[aria-pressed],[aria-selected],[aria-current],[aria-checked],[aria-valuenow],[aria-invalid],[aria-activedescendant],input,textarea,button';
  function signature(area) {
    return [
      area.innerText.slice(0, 4096),
      ...[...area.querySelectorAll(attr)].slice(0, 130).map(el =>
        [el.type, el.value, el.checked, el.disabled, el.ariaExpanded, el.ariaPressed, el.ariaSelected,
          el.ariaCurrent, el.ariaChecked, el.ariaValueNow, el.ariaInvalid, el.dataset.state,
          el.dataset.selected, el.getAttribute("aria-activedescendant")].join(":")),
      ...all(document, popup).map(node => node.role + ":" + node.innerText.slice(0, 90)),
    ].join("|");
  }
  const fill = (node, value) => {
    const proto = node instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(node, value);
    node.dispatchEvent(new InputEvent("input", { bubbles: true, data: value, inputType: "insertText" }));
  };
  const key = (target, key, options = {}) => {
    for (const type of ["keydown", "keyup"]) target.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true, ...options }));
  };
  const check = (pass, message) => { if (!pass) throw new Error(message); };
  let copied, printed, link;
  const onLink = e => {
    const a = e.target.closest?.("a[href]");
    if (a) { link = a.getAttribute("href"); e.preventDefault(); }
  };
  document.addEventListener("click", onLink, true);
  const oldPrint = window.print;
  const originalCopy = Object.getOwnPropertyDescriptor(navigator.clipboard, "writeText");
  Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: async text => { copied = text; } });
  window.print = () => { printed = true; };
  try {
    window.matrix.configure(preset, mode, lang);
    await tick();
    for (const i of tests) {
      const [slug, variant] = window.matrix.cases[i];
      const page = variant === "Page";
      const record = { i, slug, variant, preset, mode, lang, width };
      result.push(record);
      try {
        window.matrix.mount(i);
        await tick();
        check(root.dataset.fanoquenchUiPreset === preset && root.classList.contains("dark") === (mode === "dark")
          && root.lang === lang && innerWidth === width, "wrong environment");
        const stage = document.querySelector("[data-slot=catalog-stage]");
        const area = page ? document.querySelector("main") || document.body : stage;
        const layout = (dismissed = false) => {
          check(!document.getElementById("matrix-error"), "render exception");
          check(area && area.getBoundingClientRect().height > 0 && (page || dismissed || area.firstElementChild?.offsetHeight), "empty stage");
          for (const node of [root, document.querySelector("[data-slot=shell-content]"), area, ...all(document, "[role=dialog],[role=alertdialog]")]) {
            if (!node) continue;
            const delta = node.scrollWidth - node.clientWidth;
            if (delta > 1) record.overflow = Math.max(record.overflow || 0, delta);
          }
        };
        layout();
        const get = (selector, index = 0) => {
          const node = all(area, selector).at(index);
          check(node, "missing " + selector + " #" + index);
          return node;
        };
        const click = (selector = "button:not(:disabled)", index = 0) => {
          const node = get(selector, index);
          check(!node.disabled && node.ariaDisabled !== "true", "disabled " + selector);
          if (node.getBoundingClientRect().top >= innerHeight || node.getBoundingClientRect().bottom <= 0) {
            node.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
          }
          record.control = (node.ariaLabel || node.innerText || node.type || node.role || node.tagName).slice(0, 48);
          node.click();
        };
        const before = signature(area);
        const changed = () => signature(area) !== before;
        const select = async () => {
          click('button[aria-haspopup="listbox"]');
          const option = () => all(document, '[role=option]:not([aria-selected=true],[aria-disabled=true])')[0];
          check(await until(option), "no option");
          option().click();
          check(await until(() => !all(document, '[role=listbox]').length), "list still open");
        };
        const type = (selector = "input:not([type=hidden])", value = "QA123", index = 0) => {
          const node = get(selector, index);
          check(!node.disabled && !node.readOnly, "not editable");
          node.focus();
          fill(node, value);
          record.control = node.ariaLabel || node.type;
        };
        let verify = changed;
        let action = "activate";
        const id = slug + "/" + variant;
        const passive = [
          "timeline", "data-bar", "file-type-icon", "watermark", "setting-row", "session-client-tag", "user-display",
          "dict-tag", "banner", "descriptions", "color", "typography", "avatar", "chip", "divider", "meter",
          "progress", "skeleton", "spinner", "agent-thinking", "composer-loader",
        ].includes(slug) || [
          "result/Default", "result/Empty", "result/Loading", "status-tag/Default", "announcement/Default",
          "notification/Default", "table/Default", "stat-cards/Plain", "stat-cards/Sparkline",
        ].includes(id);
        if (passive || variant === "Disabled") {
          action = passive ? "display" : "disabled";
          if (!passive) {
            const control = get("button:disabled,textarea:disabled");
            control.click();
            check(!changed(), "disabled control changed");
          }
          const tab = all(document, '[role=tab]').at(-1);
          tab.click();
          verify = () => tab.ariaSelected === "true" && !!document.querySelector("pre");
        } else if (["input", "textarea", "search-field", "password-strength", "query-filter", "schema-form",
          "form", "form-field", "form-grid", "form-actions", "nav-list-panel", "company-settings", "account-settings",
          "integrations-page", "policy-editor", "online-sessions", "platform-enterprises", "plugin-center", "extension-records", "virtual-table", "composer", "composer-panel",
          "ai-image-generation", "multi-agent-chat", "ai-chat"].includes(slug) || id === "composer-attachments/Attach" || id === "tree-view/Search and check") {
          action = "input";
          const value = slug === "virtual-table" ? "REQ-10022" : slug === "form-field" ? "qa@example.org" : "QA123";
          const selector = "textarea,input:not([type=hidden],[type=file],[type=radio],[type=checkbox],[readonly],[disabled])";
          type(selector, value);
          verify = () => all(area, selector).some(n => n.value === value);
          if (slug === "virtual-table") verify = () => area.innerText.includes(value) && !area.innerText.includes("REQ-10021");
          if (["form", "form-field", "form-grid", "form-actions", "schema-form"].includes(slug)) {
            await tick();
            click("button[type=submit]");
            verify = () => slug === "form" ? area.querySelector("output")?.innerText === value :
              document.body.innerText.includes("已保存") || /\bsaved\b/i.test(document.body.innerText);
          }
        } else if (["checkbox", "switch", "settings-section", "permission-tree", "permission-picker", "transfer",
          "tree-transfer", "pro-table", "radio", "data-scope-picker", "check-card", "date-time-picker", "questionnaire"].includes(slug)) {
          action = "check";
          const node = get("input[type=radio]:not(:disabled,:checked),input[type=checkbox]:not(:disabled)");
          const initial = node.checked;
          node.click();
          verify = () => node.checked !== initial && changed();
        } else if (slug === "file-upload" || slug === "upload-queue") {
          action = "upload";
          const input = area.querySelector("input[type=file]");
          const files = new DataTransfer();
          files.items.add(new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "qa.png", { type: "image/png" }));
          input.files = files.files;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          verify = () => area.innerText.includes("qa.png") && changed();
        } else if (slug === "auth-card") {
          action = "submit";
          if (variant !== "Verify") {
            if (area.querySelector("[name=name]")) type("[name=name]", "Sample QA");
            type("[name=email]", "qa@example.org");
            type("[name=password]", "Demo0123");
            if (area.querySelector("[name=confirmPassword]")) type("[name=confirmPassword]", "Demo0123");
            await tick();
          }
          click("button[type=submit]");
          verify = () => /不正确|成功|does not match|completed/i.test(area.innerText);
        } else if (["select", "chart-panel", "organization-switcher", "area-chart-card", "radar-chart-card",
          "radial-chart-card", "sankey-chart-card", "contributions-card"].includes(slug)) {
          action = "select";
          await select();
        } else if (slug === "copy-button") {
          action = "copy";
          copied = null;
          click();
          verify = () => copied === "hello@example.com";
        } else if (id === "link-button/Action") {
          action = "print";
          printed = false;
          click();
          verify = () => printed;
        } else if (id === "link-button/Link" || id === "breadcrumb/Short" || slug === "web-search") {
          action = "link";
          link = null;
          if (slug === "web-search") await until(() => area.querySelector("a"));
          click("a");
          verify = () => slug === "web-search" ? !!link : link === "/components";
        } else if (slug === "slider" || slug === "time-field" || slug === "split-pane" || slug === "context-menu") {
          action = "keyboard";
          const node = get(slug === "slider" ? "input" : slug === "split-pane" ? "[role=separator]" : slug === "context-menu" ? "button" : "[role=spinbutton]");
          node.focus();
          key(node, slug === "split-pane" ? (node.ariaValueNow === node.ariaValueMin ? "End" : "Home") : slug === "context-menu" ? "F10" : slug === "time-field" ? "ArrowUp" : "ArrowRight", { shiftKey: slug === "context-menu" });
        } else if (slug === "token-input") {
          action = "type token";
          const node = get("[contenteditable=true]");
          node.focus();
          document.execCommand("insertText", false, variant === "Mention" ? "@Li" : "#Li");
          verify = () => node.innerText.includes("Li");
        } else if (slug === "input-otp") {
          action = "fill code";
          const digits = all(area, "[data-slot=otp-digit]");
          const code = variant === "Six digits" ? "735902" : "7312";
          type("input", code);
          verify = () => digits.map(n => n.value).join("") === code &&
            digits.every(n => n.clientWidth > 0 && n.getBoundingClientRect().right <= innerWidth + 1);
        } else if (slug === "date-calendar") {
          action = "select dates";
          const days = all(area, "[data-slot=calendar-day]");
          const pick = day => days.find(n => Number(n.innerText) === day).closest('[role=button]').click();
          pick(10);
          if (variant === "Range") {
            await tick();
            pick(16);
          }
          verify = () => all(area, "[data-slot=calendar-day][data-edge]")
            .map(n => Number(n.innerText)).join(",") === (variant === "Range" ? "10,16" : "10");
        } else if (slug === "tree-select" || slug === "tab-switcher") {
          action = "choose item";
          click();
          const target = () => slug === "tab-switcher"
            ? all(document, "[role=dialog] button").findLast(n => n.innerText.trim())
            : document.querySelector("[role=dialog] [role=row][data-key=engineering]");
          check(await until(target), "no picker item");
          const item = target();
          const label = item.ariaLabel || item.innerText;
          item.click();
          verify = () => !!label && area.innerText.includes(label) && changed();
        } else if (slug === "pagination") {
          action = "next and previous";
          const current = () => Number(get('[aria-current=page]').innerText);
          const initial = current();
          click("nav > button", -1);
          check(await until(() => current() === initial + 1), "next page");
          click("nav > button", 0);
          verify = () => current() === initial;
        } else if (slug === "combo-chart-card") {
          action = "timeline";
          const node = get("[role=slider]");
          key(node, "ArrowRight");
          verify = () => Number(node.ariaValueNow) > 0;
        } else if (slug === "data-grid") {
          action = "move cell";
          const grid = get("[role=grid]");
          grid.focus();
          await tick();
          const active = grid.getAttribute("aria-activedescendant");
          key(grid, "ArrowDown");
          verify = () => grid.getAttribute("aria-activedescendant") !== active;
        } else if (slug === "section-navigation") {
          if (all(area, "nav [aria-current]").length) click("nav button", 1);
          else await select();
          verify = () => get("section", 1).parentElement.scrollTop > 0;
        } else if (slug === "master-detail-layout") {
          const find = () => all(area, "button").find(n => /Design|设计部/.test(n.innerText));
          if (!find()) { click(); await until(find); }
          find().click();
          verify = () => area.innerText.includes("4");
        } else if (slug === "navigation-progress") {
          click("button", 1);
          verify = () => !area.querySelector("[role=progressbar]");
        } else if (slug === "file-browser") {
          click('button[aria-label="List view"],button[aria-label="列表视图"]');
        } else if (id === "pro-form/Default") {
          click("button[type=submit]");
        } else if (slug === "app-shell" || slug === "global-workspace") {
          const link = all(area, "a,button").find(n => /Department management|部门管理/.test(n.ariaLabel || n.innerText));
          if (link) link.click();
          else click();
        } else {
          const specific = {
            "stat-card": "[role=button]", "file-attachment": "button:last-of-type", "relation-panel": "button",
            "tag-group": "[role=row]", "tabs": "[role=tab],button",
            "table": "tbody tr", "tree-table": "tbody button",
            "form-section": "button[type=submit]", "change-password-form": "button[type=submit]",
            "login-form": "button[type=submit]", "data-table": 'button[aria-haspopup=listbox]',
            "notification-settings": 'input[type=checkbox]',
          };
          const second = ["bar-chart", "pie-chart", "image-viewer", "settings-layout", "relation-panel", "workspace-tabs",
            "tag-group", "tabs", "bar-list-card", "scatter-chart-card", "stage-bars-card", "funnel-chart-card",
            "heatmap-chart-card", "most-active-days-card", "finance-dashboard", "marketing-dashboard",
            "ai-profile", "project-board", "home-dashboard",
            "calendar", "file-management", "role-management", "sidebar", "team-settings", "billing-page",
          ].includes(slug) || id === "button-group/Toggle";
          if (slug === "chat-starter") {
            check(await until(() => document.body.innerText.includes("查看演示") || document.body.innerText.includes("Skip"), 3000), "setup");
            const demo = all(document, "button").find(n => /跳过|Skip/.test(n.innerText));
            demo.click();
            verify = () => !!document.querySelector("#agent-composer-input");
          } else {
            const third = ["authentication-security", "configuration-records"].includes(slug);
            click(specific[slug], third ? 2 : second ? 1 : 0);
          }
        }
        record.action = action;
        check(await until(verify, 1700), "no effect");
        layout(variant === "Dismissible");
      } catch (error) {
        record.error = error.message;
      }
    }
  } finally {
    window.matrix.mount(null);
    channel.port1.close();
    channel.port2.close();
    document.removeEventListener("click", onLink, true);
    window.print = oldPrint;
    if (originalCopy) Object.defineProperty(navigator.clipboard, "writeText", originalCopy);
    else delete navigator.clipboard.writeText;
  }
  return result;
}
