export type Meeting = {
  id: number; title: string; start: string; end: string; time: string; source: string; guests: string;
};
export const sources = ["Team", "Personal", "Launch"];
export const agenda: Meeting[] = [
  ["Design sprint", "11-30", "12-02", "09:30", "Team"],
  ["Planning", "12-07", "12-07", "10:00", "Team"],
  ["Photo walk", "12-12", "12-12", "13:00", "Personal"],
  ["Weekly standup", "12-15", "12-15", "08:30", "Team"],
  ["Product review", "12-15", "12-15", "11:00", "Launch"],
  ["Lunch with Ava", "12-15", "12-15", "12:30", "Personal"],
  ["Roadmap sign-off", "12-15", "12-16", "16:00", "Launch"],
  ["Interview", "12-18", "12-18", "13:00", "Team"],
  ["Launch week", "12-21", "12-24", "09:00", "Launch"],
  ["Studio visit", "12-27", "12-27", "11:00", "Personal"],
  ["Year-end break", "12-31", "01-02", "08:30", "Team"],
].map(([title, start, end, time, source], id) => ({
  title, start: "2026-" + start, end: (end < start ? "2027-" : "2026-") + end, time, source, id,
  guests: source === "Personal" ? "Ava Kim" : "Ava Kim, Eli Chen, Nina Ross",
}));
export function monthCells(year: number, month: number) {
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, i) =>
    new Date(Date.UTC(year, month, i + 1 - offset)).toISOString().slice(0, 10));
}
export function meetingsOn(rows: Meeting[], date: string, source: string) {
  return rows.filter(m => (source === "All calendars" || m.source === source) && m.start <= date && m.end >= date)
    .sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id);
}
export function validMeeting(m: Meeting) {
  return !!m.title.trim() && /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time) && m.start <= m.end && sources.includes(m.source);
}
