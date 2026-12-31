const frameSelector = '[data-slot="navigation-layout"]';
const desktop = '[data-navigation-toggle="desktop"]';
const mobile = '[data-navigation-toggle="mobile"]';
const region = '[data-navigation-desktop]';

/** Snapshot only the disappearing navigation. A drawer is portalled outside its frame. */
export function navigationFocusSource(frame: HTMLElement, drawerId: string, toMobile: boolean) {
  const active = frame.ownerDocument.activeElement;
  if (!active) return null;
  const dialog = active.closest("dialog, [role=dialog], [role=alertdialog], [popover]");
  const overlay = active.closest('[data-slot="drawer-overlay"]');
  if (!toMobile && overlay?.getAttribute("data-navigation-owner") === drawerId) {
    return dialog && overlay.querySelector('[role=dialog]') === dialog ? active : null;
  }
  if (active.closest(frameSelector) !== frame || (dialog && !dialog.contains(frame))) return null;
  return active.closest(toMobile ? desktop + ", " + region : mobile) ? active : null;
}

/** A modal, editor or host focus handler may already have taken over during commit. */
export function restoreNavigationFocus(frame: HTMLElement, previous: Element, toMobile: boolean) {
  const doc = frame.ownerDocument;
  if (doc.activeElement !== doc.body && doc.activeElement !== previous) return;
  const candidates = toMobile ? [mobile] : [desktop, region + " [aria-current]", region + " :is(button, a[href])"];
  for (const selector of candidates) {
    for (const target of frame.querySelectorAll<HTMLElement>(selector)) {
      if (target.closest(frameSelector) !== frame || !target.getClientRects().length ||
        target.matches(":disabled") || target.closest("[inert]")) continue;
      target.focus({ preventScroll: true });
      if (doc.activeElement === target) return;
    }
  }
}
