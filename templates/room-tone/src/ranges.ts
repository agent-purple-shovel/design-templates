import type { Clip, Source } from "./archive";
export const clock = (time: number) =>
  [Math.floor(time / 60), time % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export const keyFor = ({ source, first, last }: Clip) =>
  JSON.stringify([source, first, last]);
export function passage(source: Source, { first, last }: Clip) {
  const start = source.lines[first][0];
  const end = source.lines[last + 1]?.[0] ?? source.end;
  const lines = source.lines.slice(first, last + 1);
  return {
    start,
    end,
    duration: end - start,
    lines,
    range: clock(start) + " – " + clock(end),
  };
}
