import assert from "node:assert/strict";
import test from "node:test";
import { navigationFocusSource, restoreNavigationFocus } from "../../components/application/dashboard/navigation-focus.ts";

// Model the two DOM snapshots around a resize, including the portalled dialog.
function fixture() {
  const doc = { body: {} };
  const frame = {
    ownerDocument: doc,
    querySelectorAll(selector) {
      return [mobile, desktop].filter(node => node.closest(selector));
    },
  };
  const control = kind => ({
    closest(selector) {
      if (selector.includes("navigation-layout")) return frame;
      return selector.includes('data-navigation-toggle="' + kind + '"') ? this : null;
    },
    matches: () => false,
    getClientRects: () => [{}],
    focus() { doc.activeElement = this; },
  });
  const desktop = control("desktop");
  const mobile = control("mobile");
  const dialog = {};
  const overlay = { getAttribute: () => "owner", querySelector: () => dialog };
  const drawer = {
    closest(selector) {
      if (selector.includes("drawer-overlay")) return overlay;
      return selector.includes("role=dialog") ? dialog : null;
    },
  };
  return { doc, frame, desktop, mobile, drawer };
}

test("desktop toggle hands focus to the mobile opener on entering drawer mode", () => {
  const { doc, frame, desktop, mobile } = fixture();
  doc.activeElement = desktop;
  const previous = navigationFocusSource(frame, "owner", true);
  assert.equal(previous, desktop);
  doc.activeElement = doc.body;
  restoreNavigationFocus(frame, previous, true);
  assert.equal(doc.activeElement, mobile);
});

test("the disappearing opener and the owned drawer both hand focus back to desktop", () => {
  const { doc, frame, desktop, mobile, drawer } = fixture();
  for (const source of [mobile, drawer]) {
    doc.activeElement = source;
    const previous = navigationFocusSource(frame, "owner", false);
    assert.equal(previous, source);
    doc.activeElement = doc.body;
    restoreNavigationFocus(frame, previous, false);
    assert.equal(doc.activeElement, desktop);
  }
  doc.activeElement = drawer;
  assert.equal(navigationFocusSource(frame, "other", false), null);
});

test("leave editors and host dialogs alone before and after a breakpoint commit", () => {
  const { doc, frame, desktop, mobile } = fixture();
  const editor = { closest: selector => selector.includes("navigation-layout") ? frame : null };
  const modal = { contains: () => false };
  const panel = { closest: selector => selector.includes("role=dialog") ? modal : desktop.closest(selector) };
  for (const target of [editor, panel]) {
    for (const narrow of [true, false]) {
      doc.activeElement = target;
      assert.equal(navigationFocusSource(frame, "owner", narrow), null);
      restoreNavigationFocus(frame, narrow ? desktop : mobile, narrow);
      assert.equal(doc.activeElement, target);
    }
  }
});
