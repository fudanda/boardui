export const layouts = ["vertical", "horizontal", "mixed", "double", "grouped"] as const;
export type NavLayout = typeof layouts[number];

type Group = { key: string; label: string; items: readonly { key: string; label: string }[] };

/** Empty groups never become a dead end when changing sections. Keys are stable across layouts. */
export function resolveNavigation<G extends Group>(groups: readonly G[], key?: string): {
  available: G[]; active?: G; selected?: G["items"][number];
} {
  const available = groups.filter(group => group.items.length > 0);
  const active = available.find(group => group.items.some(item => item.key === key)) ?? available[0];
  const selected = active?.items.find(item => item.key === key) ?? active?.items[0];
  return { available, active, selected };
}

export function navigationMode(layout: NavLayout, narrow: boolean) {
  const mode = narrow && layout !== "grouped" ? "vertical" : layout;
  return {
    mode,
    top: mode === "mixed" || mode === "horizontal",
    split: mode === "mixed" || mode === "double",
    side: !narrow && mode !== "horizontal",
  };
}

export function filterNavigation<G extends Group>(groups: readonly G[], search: string): readonly G[] {
  const term = search.trim().toLowerCase();
  if (!term) return groups;
  return groups.map(group => group.label.toLowerCase().includes(term) ? group : {
    ...group, items: group.items.filter(item => item.label.toLowerCase().includes(term)),
  }).filter(group => group.items.length > 0);
}
