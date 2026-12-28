import type { Appearance } from "./preferences";
import type { AccentHue } from "@/components/application/theme/accent";

export type BoardUIAppearance = Appearance<AccentHue>;

// The legacy theme helpers are usable without React or a mounted provider.
type Owner = {
  read: () => BoardUIAppearance;
  change: (patch: Partial<BoardUIAppearance>) => void;
};
export let appearanceOwner: Owner | undefined;
export function registerAppearance(owner: Owner) {
  appearanceOwner = owner;
  return () => {
    if (appearanceOwner === owner) appearanceOwner = undefined;
  };
}
