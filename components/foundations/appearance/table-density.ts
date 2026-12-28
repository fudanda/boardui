"use client";

import { useState, useSyncExternalStore } from "react";

export const tableDensities = [
  { id: "inherit", label: "Follow global" },
  { id: "comfortable", label: "Comfortable" },
  { id: "compact", label: "Compact" },
] as const;

type Density = typeof tableDensities[number]["id"];

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-density"] });
  return () => observer.disconnect();
}

const isCompact = () => document.documentElement.dataset.density === "compact";

// Static hosts can set the root attribute without installing a React provider.
export function useTableDensity() {
  const globalCompact = useSyncExternalStore(subscribe, isCompact, () => false);
  const [density, setDensity] = useState<Density>("inherit");
  const compact = density === "inherit" ? globalCompact : density === "compact";
  return { density, setDensity, compact };
}
