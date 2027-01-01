export type Client = { device?: string; os?: string; browser?: string };
export function clientName(device?: string) {
  switch (device?.trim().toLowerCase()) {
    case "web": return "Web";
    case "desktop": return "Desktop";
    case "tablet": return "Tablet";
    case "mobile": return "Mobile";
    default: return "Unknown";
  }
}
