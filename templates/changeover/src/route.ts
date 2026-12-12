import { walks, type SetTime } from "./programme";

export function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function clock(min: number) {
  return [Math.floor(min / 60), min % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function chronological(sets: SetTime[]) {
  return [...sets].sort(
    (a, b) => minutes(a.start) - minutes(b.start) || a.id.localeCompare(b.id),
  );
}
export function runningOrder(sortedPicks: SetTime[]) {
  return sortedPicks.map((set, index, all) => {
    const prev = all[index - 1];
    const walk = prev ? walks[prev.stage][set.stage] : 0;
    const arrival = prev ? minutes(prev.end) + walk : minutes(set.start);
    const duration = minutes(set.end) - minutes(set.start);
    const missed = Math.min(
      duration,
      Math.max(0, arrival - minutes(set.start)),
    );
    return {
      set,
      prev,
      walk,
      arrival,
      missed,
      duration,
      key: JSON.stringify([prev?.id, set.id]),
    };
  });
}
export function scale(sets: SetTime[]) {
  const first =
    Math.floor(Math.min(...sets.map((s) => minutes(s.start))) / 30) * 30;
  const last =
    Math.ceil(Math.max(...sets.map((s) => minutes(s.end))) / 30) * 30;
  return {
    ticks: Array.from({ length: (last - first) / 30 + 1 }, (_, i) =>
      clock(first + i * 30),
    ),
    position: (time: string) =>
      (100 * (minutes(time) - first)) / (last - first) + "%",
    width: (set: SetTime) =>
      (100 * (minutes(set.end) - minutes(set.start))) / (last - first) + "%",
  };
}
