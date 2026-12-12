import { incident, errors, type Region } from "./incident";
export type Range = [number, number];
export function clock(minute: number) {
  return (
    String((incident.hour + Math.floor(minute / 60)) % 24).padStart(2, "0") +
    ":" +
    String(minute % 60).padStart(2, "0")
  );
}
export function readTime(value: string) {
  return Array.from({ length: 61 }, (_, i) => clock(i)).indexOf(value);
}
export function series(region: Region) {
  const samples = Array.from({ length: 361 }, (_, index) => {
    const minute = index / 6;
    if (region.gap && minute >= region.gap[0] && minute < region.gap[1])
      return null;
    const next = region.anchors.findIndex(([m]) => m >= minute);
    const end = next < 0 ? region.anchors.length - 1 : next;
    const [a, low] = region.anchors[Math.max(0, end - 1)];
    const [b, high] = region.anchors[end];
    const base =
      a === b || next < 0
        ? high
        : low + ((high - low) * (minute - a)) / (b - a);
    const noise =
      Math.sin((index + region.name.length * 45) * 132.71) * 4239.47;
    const ms = Math.round(
      base + (noise - Math.floor(noise) - 0.5) * (66 + base * 0.22),
    );
    return { minute, ms: Math.max(0, ms) };
  });
  const events = region.failures.flatMap(([time, error, duration]) => {
    const [m, s] = time.split(":").map(Number);
    const minute = m + s / 60;
    if (region.gap && minute >= region.gap[0] && minute < region.gap[1])
      return [];
    return [
      {
        ...errors[error],
        minute,
        duration,
        region: region.name,
        time: clock(m) + ":" + time.slice(-2),
        id: region.code + "-" + time.replace(":", ""),
      },
    ];
  });
  return { ...region, samples, events };
}
export type Trace = ReturnType<typeof series>;
export type Failure = Trace["events"][number];
export function compare(trace: Trace, [start, end]: Range) {
  const values = trace.samples.flatMap((p) =>
    p && p.minute >= start && p.minute < end ? [p.ms] : [],
  );
  const events = trace.events.filter(
    (e) => e.minute >= start && e.minute < end,
  );
  return {
    trace,
    events,
    peak: values.length ? Math.max(...values) : null,
    partial: values.length > 0 && values.length < (end - start) * 6,
  };
}
