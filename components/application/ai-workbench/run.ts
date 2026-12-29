export const questions = [
  { title: "What should we review?", options: ["Campaign performance", "Project delivery", "Team capacity", "Other"], multi: false },
  { title: "What should the brief include?", options: ["Key metrics", "Risks", "Next actions", "Other"], multi: true },
  { title: "Who will read it?", options: ["Leadership", "Project team", "Customers", "Other"], multi: false },
];

export type Answer = { selected: string[]; custom: string };
export function toggle(answer: Answer, option: string, multi: boolean): Answer {
  const selected = !multi ? [option] : answer.selected.includes(option) ?
    answer.selected.filter(value => value !== option) : [...answer.selected, option];
  return { ...answer, selected };
}

export function valid(answer: Answer) {
  return answer.selected.length > 0 && (!answer.selected.includes("Other") || !!answer.custom.trim());
}

export function values(answer: Answer) {
  return answer.selected.map(value => value === "Other" ? answer.custom.trim() : value);
}

export type Step = { id: string; title: string; detail: string; resource: string; tokens: number };

export function uniqueSteps(steps: Step[]) {
  return [...new Map(steps.map(step => [step.id, step])).values()];
}

export function plan(answers: Answer[]) {
  const topic = values(answers[0])[0];
  const audience = values(answers[2])[0];
  const sections = values(answers[1]);
  const source = topic === "Campaign performance" ? "campaigns.csv" : topic === "Team capacity" ? "seats.csv" : "board.json";
  return uniqueSteps([
    { id: "read", title: "Read the brief", detail: topic, resource: "brief.txt", tokens: 480 },
    { id: "source", title: "Inspect the sample", detail: "Check the available fields", resource: source, tokens: 2100 },
    ...sections.map((section, i) => ({ id: "section-" + i, title: "Draft " + section, detail: "Prepare section " + (i + 1),
      resource: "section-" + (i + 1) + ".md", tokens: 920 })),
    { id: "review", title: "Review the summary", detail: "Check clarity for " + audience, resource: "review.txt", tokens: 600 },
    { id: "deliver", title: "Assemble the brief", detail: topic + " · " + audience, resource: "summary.md", tokens: 340 },
  ]);
}

export function capacity(limit: number, buckets: (number | null)[]) {
  const used = buckets.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  return { used, free: Math.max(0, limit - used), over: Math.max(0, used - limit),
    percent: limit > 0 ? used / limit * 100 : null, incomplete: buckets.includes(null) };
}
