import type { TableQuery } from "../pro-table/model";
import type { DateRangeValue } from "@/components/base/date-picker/date-range-picker";

const people = [
  ["林若安", "Rina Lin"], ["许知远", "Evan Xu"], ["陆思琪", "Sophie Lu"], ["周明哲", "Ming Zhou"],
  ["沈星", "Stella Shen"], ["李雅雯", "Alice Li"], ["陈予川", "Alex Chen"], ["赵沐", "Mia Zhao"],
  ["吴雨彤", "Tiffany Wu"], ["蒋一诺", "Nova Jiang"], ["王梓宁", "Nina Wang"], ["唐可欣", "Kira Tang"],
  ["朱晨", "Chris Zhu"], ["韩逸飞", "Felix Han"], ["罗浩然", "Harry Luo"], ["苏曼", "Mandy Su"],
  ["秦清", "Claire Qin"], ["曹晓岚", "Lana Cao"], ["欧阳予安（外部协作）", "Ann Ouyang (External collaborator)"],
];
const cities = [["上海", "Shanghai"], ["北京", "Beijing"], ["杭州", "Hangzhou"], ["深圳", "Shenzhen"], ["广州", "Guangzhou"], ["", ""]];
export const devices = ["Desktop", "Mobile", "Tablet", "Unknown"];
export const initialFilters: SessionFilters = { keyword: "", device: "", status: "", minutes: {}, dates: null };
export type SessionFilters = {
  keyword: string; device: string; status: string;
  minutes: { min?: number; max?: number };
  dates: DateRangeValue | null;
};

export function createSessions(now: number) {
  return Array.from({ length: 41 }, (_, i) => {
    const user = i % people.length;
    const device = i === 9 ? 3 : i % 3;
    const minutes = Math.floor(i * 3.75);
    return {
      id: "S-" + (8401 + i), user, name: people[user], city: cities[i % cities.length],
      device: devices[device], minutes, time: now - minutes * 60_000,
      browser: ["Chrome", "Safari", "Edge", "Firefox"][i % 4],
      os: ["Windows", "iOS", "Android", "—"][device],
      email: people[user][1].split(" ")[0].toLowerCase() + "@example.com",
      ip: "192.0.2." + (10 + i), status: i % 4 === 3 ? "Idle" : "Recently active",
    };
  });
}
export type Session = ReturnType<typeof createSessions>[number];

export function endSessions(rows: Session[], target: Session, scope: "single" | "all") {
  return rows.filter(row => scope === "all" ? row.user !== target.user : row.id !== target.id);
}

/** The demo server owns filtering, sorting and paging. No real session IDs leave this page. */
export function listSessions(rows: Session[], filters: SessionFilters, query: TableQuery, language: 0 | 1) {
  const { keyword, minutes, status, device, dates } = filters;
  const term = keyword.trim().toLowerCase();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const first = dates?.start.toDate(zone).getTime() ?? -Infinity;
  const end = dates?.end.add({ days: 1 }).toDate(zone).getTime() ?? Infinity;
  const results = rows.filter(row => (!device || device === row.device) && (!status || status === row.status)
    && row.minutes >= (minutes.min ?? 0) && row.minutes <= (minutes.max ?? Infinity)
    && row.time >= first && row.time < end
    && [...row.name, row.email, row.ip, row.id].some(value => value.toLowerCase().includes(term)));
  const sort = query.sort;
  if (sort) results.sort((a, b) => {
    const delta = sort.id === "name" ? a.name[language].localeCompare(b.name[language], language ? "en" : "zh-CN")
      : sort.id === "minutes" ? a.minutes - b.minutes : a.time - b.time;
    return sort.descending ? -delta : delta;
  });
  const offset = (query.page - 1) * query.pageSize;
  return { data: results.slice(offset, offset + query.pageSize), total: results.length };
}
