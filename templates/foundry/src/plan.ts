export const machines = [
  {
    name: "Laser cutter",
    detail: "Fibre laser · 6 kW",
    temp: 42,
    load: 78,
    status: "Running",
  },
  {
    name: "Robotic welder",
    detail: "6-axis arm · MIG",
    temp: 64,
    load: 86,
    status: "Running",
  },
  {
    name: "Hydraulic press",
    detail: "Servo press · 160 t",
    temp: 51,
    load: 72,
    status: "Running",
  },
  {
    name: "CNC mill",
    detail: "Vertical mill · 5-axis",
    temp: 39,
    load: 0,
    status: "Idle",
  },
  {
    name: "Assembly robot",
    detail: "6-axis arm · 20 kg",
    temp: 33,
    load: 0,
    status: "Idle",
  },
  {
    name: "Punch press",
    detail: "Turret press · 30 t",
    temp: 28,
    load: 0,
    status: "Service",
  },
];
export const lineOf = (i: number) => (i < 3 ? "A" : "B");
export const code = (i: number) => lineOf(i) + "-0" + ((i % 3) + 1);
export const clock = (minutes: number) =>
  String(6 + Math.floor(minutes / 60)).padStart(2, "0") +
  ":" +
  String(minutes % 60).padStart(2, "0");
export const now = 195;
export const shift = 480;
export const restart = 225;
export type Job = {
  id: string;
  name: string;
  line: string;
  start: number;
  duration: number;
  rate: number;
};
export const initial: Job[] = [
  {
    id: "4820",
    name: "Base plates",
    line: "A",
    start: 0,
    duration: 90,
    rate: 96,
  },
  {
    id: "4822",
    name: "Motor mounts",
    line: "A",
    start: 90,
    duration: 135,
    rate: 120,
  },
  {
    id: "4826",
    name: "Frame brackets",
    line: "A",
    start: 240,
    duration: 90,
    rate: 144,
  },
  {
    id: "4830",
    name: "Pivot arms",
    line: "A",
    start: 345,
    duration: 105,
    rate: 112,
  },
  {
    id: "4821",
    name: "End caps",
    line: "B",
    start: 0,
    duration: 105,
    rate: 128,
  },
  {
    id: "4823",
    name: "Guide rails",
    line: "B",
    start: 105,
    duration: 75,
    rate: 108,
  },
  {
    id: "4827",
    name: "Bearing housings",
    line: "B",
    start: 225,
    duration: 120,
    rate: 92,
  },
  {
    id: "4831",
    name: "Drive hubs",
    line: "B",
    start: 360,
    duration: 120,
    rate: 104,
  },
];
export const end = (j: Job) => j.start + j.duration;
export function conflict(jobs: Job[], job: Job, start: number) {
  if (!Number.isInteger(start) || start % 15 || start <= now || start >= shift)
    return "Choose a future quarter hour within this shift.";
  if (job.start <= now) return "Only upcoming jobs can move.";
  if (job.line === "B" && start < restart)
    return "Line B is under service until 09:45.";
  const overlap = jobs.find(
    (j) =>
      j.line === job.line &&
      j.id !== job.id &&
      j.start < start + job.duration &&
      end(j) > start,
  );
  return overlap
    ? "Overlaps " +
        overlap.name +
        " (" +
        clock(overlap.start) +
        "–" +
        clock(end(overlap)) +
        ")."
    : "";
}
export function forecast(jobs: Job[], line: string) {
  return Array.from({ length: 8 }, (_, h) =>
    jobs
      .filter((j) => j.line === line)
      .reduce(
        (sum, j) =>
          sum +
          (j.rate *
            Math.max(
              0,
              Math.min(end(j), 60 * (h + 1)) - Math.max(j.start, 60 * h),
            )) /
            60,
        0,
      ),
  );
}
export const total = (hours: number[]) => hours.reduce((a, b) => a + b, 0);
