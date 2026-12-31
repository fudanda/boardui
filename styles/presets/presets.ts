export const presets = [
  { id: "fanoquench-ui", name: "FanoQuench UI", entry: "styles/core.css", version: 1 },
  { id: "ant", name: "Ant", entry: "styles/presets/ant/index.css", version: 1 },
  { id: "semi", name: "Semi", entry: "styles/presets/semi/index.css", version: 1 },
] as const;

export type PresetId = (typeof presets)[number]["id"];
export const presetIds = presets.map(({ id }) => id);

export function nextPreset(current: PresetId): PresetId {
  return presetIds[(presetIds.indexOf(current) + 1) % presetIds.length];
}
