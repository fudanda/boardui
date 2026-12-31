import assert from "node:assert/strict";
import test from "node:test";
import { recoverPagerFocus } from "../../components/application/pro-table/pagination-focus.ts";

function fixture() {
  const doc = new EventTarget();
  doc.body = doc.activeElement = {};
  const control = () => ({
    isConnected: true, disabled: false,
    matches(selector) { return selector === ":disabled" && this.disabled; },
    focus() { doc.activeElement = this; },
  });
  const previous = control(), page = control(), size = control(), refresh = control();
  const footer = { querySelector: selector => selector.includes("aria-current") ? footer.page : size, page };
  const table = { ownerDocument: doc, footer, querySelector: selector => selector.includes("table-pagination") ? table.footer : refresh };
  const source = { current: previous };
  const render = (loading = false, failed = false) => recoverPagerFocus(table, source, loading, failed);
  return { doc, table, previous, source, page, size, refresh, render };
}

test("interior arrows, page numbers and jump controls keep their focus", () => {
  const { doc, previous, render } = fixture();
  previous.focus();
  render(true);
  render();
  assert.equal(doc.activeElement, previous);
});

test("a disabled boundary arrow yields to the current page only after success", () => {
  const { doc, previous, page, render } = fixture();
  previous.disabled = true;
  const cleanup = render(true);
  assert.equal(doc.activeElement, doc.body);
  cleanup();
  render();
  assert.equal(doc.activeElement, page);
});

test("a removed page falls back to the clamped page, size selector or toolbar", () => {
  for (const pages of [3, 1, 0]) {
    const { doc, table, previous, page, size, refresh, render } = fixture();
    previous.isConnected = false;
    if (pages < 2) table.footer.page = null;
    if (!pages) table.footer = null;
    render();
    assert.equal(doc.activeElement, pages > 1 ? page : pages ? size : refresh);
  }
});

test("failure, a modal or another table consumes any pending recovery", () => {
  for (const failed of [true, false]) {
    const { doc, previous, render } = fixture();
    previous.disabled = true;
    render(true)();
    const target = failed ? doc.body : {};
    doc.activeElement = target;
    render(false, failed);
    assert.equal(doc.activeElement, target);
    doc.activeElement = doc.body;
    render();
    assert.equal(doc.activeElement, doc.body);
  }
});

test("pointer, temporary focus and Tab supersede delayed paging even when focus returns to body", () => {
  for (const type of ["focusin", "pointerdown", "keydown"]) {
    const { doc, previous, render } = fixture();
    previous.disabled = true;
    const cleanup = render(true);
    doc.dispatchEvent(Object.assign(new Event(type), { key: "Tab" }));
    cleanup();
    render();
    assert.equal(doc.activeElement, doc.body);
  }
});

test("a rapid second navigation supersedes the old pending control", () => {
  const { doc, previous, source, size, render } = fixture();
  previous.disabled = true;
  const cleanup = render(true);
  source.current = size;
  size.focus();
  cleanup();
  render();
  assert.equal(doc.activeElement, size);
});
