export type Lift = { name: string; kg: number; reps: number };
export type SetRow = Lift & { done: boolean };
export type Session = {
  id: number;
  day: number;
  title: string;
  rows: SetRow[];
  complete: boolean;
};

export const lifts: Lift[] = [
  { name: "Bench press", kg: 70, reps: 8 },
  { name: "Bent-over row", kg: 60, reps: 10 },
  { name: "Overhead press", kg: 35, reps: 8 },
  { name: "Lat pulldown", kg: 55, reps: 12 },
  { name: "Dumbbell curl", kg: 14, reps: 10 },
  { name: "Triceps pushdown", kg: 25, reps: 12 },
  { name: "Back squat", kg: 90, reps: 8 },
  { name: "Romanian deadlift", kg: 80, reps: 10 },
  { name: "Leg press", kg: 130, reps: 10 },
  { name: "Calf raise", kg: 50, reps: 12 },
  { name: "Deadlift", kg: 105, reps: 5 },
  { name: "Incline press", kg: 50, reps: 10 },
  { name: "Cable fly", kg: 20, reps: 12 },
  { name: "Lateral raise", kg: 8, reps: 15 },
  { name: "Push-up", kg: 0, reps: 12 },
  { name: "Reverse lunge", kg: 24, reps: 10 },
  { name: "Hip thrust", kg: 85, reps: 10 },
  { name: "Seated row", kg: 50, reps: 10 },
];
export const today = 3;
export function date(
  day: number,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) {
  return new Date(2026, 5, 15 + day).toLocaleDateString("en-AU", opts);
}
export function monday(day: number) {
  return Math.floor(day / 7) * 7;
}
export function groups(rows: SetRow[]) {
  return [...new Set(rows.map((r) => r.name))];
}
export function volume(rows: SetRow[]) {
  return rows.reduce((total, r) => total + r.reps * r.kg, 0);
}
export function number(value: number) {
  return value.toLocaleString("en-AU", { maximumFractionDigits: 2 });
}
export function valid(row: SetRow) {
  return (
    Number.isInteger(row.reps) &&
    row.reps >= 1 &&
    row.reps <= 999 &&
    row.kg >= 0 &&
    row.kg <= 999 &&
    Number(row.kg.toFixed(2)) === row.kg
  );
}

export function initialSessions() {
  const plans: [string, number[]][] = [
    ["Push day", [0, 11, 2, 12, 5]],
    ["Lower body", [6, 7, 8, 9, 15]],
    ["Pull day", [10, 1, 3, 17, 4]],
    ["Upper body", [0, 1, 2, 3, 4, 5]],
    ["Full body", [6, 0, 1, 16, 2]],
  ];
  const sessions: Session[] = [];
  function add(day: number, plan: number, count: number, scale: number) {
    const [title, indices] = plans[plan];
    const complete = day < today;
    const rows = indices.flatMap((i) =>
      Array.from({ length: count }, () => ({
        ...lifts[i],
        kg: Math.round(lifts[i].kg * scale),
        done: complete,
      })),
    );
    sessions.push({ id: sessions.length, day, title, rows, complete });
  }
  [3, 4, 3, 4, 5, 3, 4, 4, 5, 4, 5, 3].forEach((days, i) => {
    for (let d = 0; d < days; d++)
      add(
        (i - 12) * 7 + [0, 1, 3, 5, 6][d],
        d,
        i % 3 === 0 ? 4 : 3,
        0.68 + i * 0.025,
      );
  });
  add(0, 0, 4, 1);
  add(1, 1, 3, 1);
  add(2, 2, 4, 1);
  add(3, 3, 3, 1);
  add(5, 4, 3, 1);
  return sessions.reverse();
}
export type Metric = "Training volume" | "Sets" | "Reps";
export function series(sessions: Session[], weeks: number, metric: Metric) {
  return Array.from({ length: weeks }, (_, i) => {
    const start = (1 - weeks + i) * 7;
    const rows = sessions
      .filter((s) => s.complete && monday(s.day) === start)
      .flatMap((s) => s.rows);
    const value =
      metric === "Training volume"
        ? volume(rows)
        : metric === "Sets"
          ? rows.length
          : rows.reduce((a, r) => a + r.reps, 0);
    return { start, value };
  });
}
