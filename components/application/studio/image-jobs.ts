const examples = [
  ["floral", "Layered botanical study", "4 / 5"],
  ["kitchen", "Warm morning in the studio", "1 / 1"],
  ["sunrise", "Sunrise in soft light", "16 / 9"],
  ["seafood", "An editorial food photograph", "4 / 5"],
  ["space-squid", "Playful deep space illustration", "1 / 1"],
  ["shark-collage", "Ocean paper collage", "4 / 5"],
  ["vending-machine", "A colorful city vignette", "16 / 9"],
];
export type RenderJob = { id: number; room: string; prompt: string; aspect: string; url: string; seconds: number };
export const history: RenderJob[] = examples.map(([file, prompt, aspect], id) => ({
  id, prompt, aspect, room: id % 2 ? "Editorial" : "Exploration", url: "/carousel/" + file + ".webp", seconds: 0,
}));
export function startJob(id: number, room: string, prompt: string, aspect: string): RenderJob {
  const index = Array.from(prompt).reduce((sum, c) => sum + c.charCodeAt(0), id) % examples.length;
  return { ...history[index], id, room, prompt, aspect, seconds: 5 };
}
export const tickJobs = (jobs: RenderJob[]) => jobs.map(job => job.seconds > 0 ? { ...job, seconds: job.seconds - 1 } : job);
