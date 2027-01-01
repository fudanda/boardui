export const models = [
  { provider: "Atlas", name: "Atlas Fast", reason: false },
  { provider: "Atlas", name: "Atlas Pro", reason: true },
  { provider: "Nova", name: "Nova Mini", reason: false },
  { provider: "Nova", name: "Nova Reason", reason: true },
  { provider: "Studio", name: "Studio Code", reason: true },
];

export function canSubmit(key: string, shift: boolean, composing: boolean, code: number) {
  return key === "Enter" && !shift && !composing && code !== 229;
}

export type Upload = { id: number; file: File; progress: number };
export function advance(queue: Upload[]) {
  const active = queue.findIndex(item => item.progress < 100);
  return queue.map((item,i) => i !== active ? item : {
    ...item, progress: Math.min(100, item.progress + Math.max(2, 9 - Math.floor(item.file.size / 1000000))),
  });
}

export type Source = { url: string; title: string };
export const pages: Source[] = [
  { title: "Upstream component reference", url: "https://www.boardui.com/components" },
  { title: "Layout direction", url: "https://www.boardui.com/rtl" },
  { title: "React components", url: "https://react.dev/learn/your-first-component" },
  { title: "Updating state", url: "https://react.dev/learn/updating-objects-in-state" },
  { title: "React Aria", url: "https://react-spectrum.adobe.com/react-aria/" },
];
export function domains(sources: Source[]) {
  const groups = new Map<string, Source[]>();
  const seen = new Set<string>();
  for (const page of sources) {
    if (!URL.canParse(page.url)) continue;
    const url = new URL(page.url);
    url.hash = "";
    if (url.protocol !== "https:" || seen.has(url.href)) continue;
    seen.add(url.href);
    groups.set(url.hostname, [...(groups.get(url.hostname) ?? []), page]);
  }
  return [...groups];
}

export type Prompt = { text: string; files: string[]; search: boolean; model: string; mode: string; effort: string };
