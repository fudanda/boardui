"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
export function reducedMotion() {
  return document.documentElement.dataset.motion === "reduced" || window.matchMedia(query).matches;
}

const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
function notify() {
  listeners.forEach(listener => listener());
}
function subscribe(listener: () => void) {
  if (!listeners.size) {
    observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    window.matchMedia(query).addEventListener("change", notify);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      observer?.disconnect();
      window.matchMedia(query).removeEventListener("change", notify);
    }
  };
}

export function useBoardMotion() {
  return useSyncExternalStore(subscribe, reducedMotion, () => false);
}
