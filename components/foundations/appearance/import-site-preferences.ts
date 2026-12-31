import type { readAppearance } from "./preferences";
import type { PresetId } from "@/styles/presets/presets";

// Serialized into the site's pre-paint script. Never imported by the library.
export function importSitePreferences(storage: Pick<Storage, "getItem" | "setItem">, key: string,
  read: typeof readAppearance, hues: string[], ids: readonly PresetId[]) {
  try {
    if (storage.getItem(key) !== null) return;
    const previous = JSON.parse(storage.getItem("boardui:appearance:v1") ?? "null");
    if (!previous || typeof previous !== "object" || Array.isArray(previous)) return;
    if (previous.preset === "boardui") previous.preset = "fanoquench-ui";
    const { value } = read(() => JSON.stringify(previous), key, hues, ids);
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Invalid JSON, denied storage or a full quota must not block first paint.
  }
}
