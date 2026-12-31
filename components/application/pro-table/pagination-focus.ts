/** A boundary disables the arrow. A smaller total can remove a page or the whole footer. */
export function recoverPagerFocus(table: HTMLElement, source: { current: HTMLElement | null }, loading: boolean, failed: boolean) {
  const previous = source.current;
  if (!previous) return;
  const doc = table.ownerDocument;
  const available = previous.isConnected && !previous.matches(":disabled");
  if (available && doc.activeElement === previous) return;
  source.current = null;
  if (failed || (doc.activeElement !== doc.body && doc.activeElement !== previous)) return;

  if (loading) {
    // Once focus falls to body, any new interaction supersedes this request.
    source.current = previous;
    const cancel = () => { if (source.current === previous) source.current = null; };
    const tab = (event: KeyboardEvent) => { if (event.key === "Tab") cancel(); };
    doc.addEventListener("focusin", cancel, true);
    doc.addEventListener("pointerdown", cancel, true);
    doc.addEventListener("keydown", tab, true);
    return () => {
      doc.removeEventListener("focusin", cancel, true);
      doc.removeEventListener("pointerdown", cancel, true);
      doc.removeEventListener("keydown", tab, true);
    };
  }

  const footer = table.querySelector(':scope > [data-slot="table-pagination"]');
  const target = available ? previous :
    footer?.querySelector<HTMLElement>('[aria-current="page"]') ??
    footer?.querySelector<HTMLElement>('button[aria-haspopup="listbox"]') ??
    table.querySelector<HTMLElement>("[data-table-action]");
  target?.focus({ preventScroll: true });
}
