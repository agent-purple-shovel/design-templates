export const today = "2026-07-14";
export const clinicians = [
  ["Dr Maya Chen", "GP"],
  ["Dr James Ellis", "GP"],
  ["Sofia Martin", "Physiotherapist"],
  ["Dr Noah Patel", "GP"],
];
export const services = [
  "Consultation",
  "Follow-up",
  "Telehealth",
  "Initial visit",
];
export const patients = [
  "Amelia Brooks",
  "Oliver Grant",
  "Isla Nguyen",
  "Thomas Reid",
  "Grace Bennett",
  "Harry Cooper",
  "Leo Park",
  "Ella Wilson",
  "Sophie Tan",
  "Henry Walsh",
  "Chloe Davis",
  "Finn Murphy",
  "Zara Harris",
  "Jack Lewis",
  "Ruby Walker",
  "Ethan Bell",
  "Liam Foster",
  "Mia Anderson",
  "Aria Singh",
  "Oscar Clark",
  "Hannah Kim",
  "Max Evans",
  "Ava Robinson",
  "Ben Scott",
  "Matilda Rose",
  "Lucas Ford",
  "Evie Campbell",
  "Archie Ward",
  "Lily Morgan",
  "Noah Walker",
  "Harper Lee",
  "William Taylor",
  "Alice Turner",
  "Daniel Hill",
  "Charlie King",
  "Ivy Wright",
  "Hugo Moore",
  "Aiden Kelly",
  "Freya Phillips",
  "Eli Wood",
  "Nina Baker",
  "Alex Peters",
  "Rose Carter",
  "Evelyn Shaw",
  "Levi Green",
  "Emma Young",
  "Sam Rivera",
  "Sienna Collins",
];
export const waiting = [45, 46, 47];
export const times = Array.from({ length: 40 }, (_, i) => 480 + 15 * i);
export function clock(min: number) {
  return (
    (Math.floor(min / 60) % 12 || 12) + ":" + String(min % 60).padStart(2, "0")
  );
}
export function time(min: number) {
  return clock(min) + (min < 720 ? " am" : " pm");
}
export function span(start: number, length: number) {
  return clock(start) + " – " + time(start + length);
}
export function dateLabel(day: string, short = false) {
  return new Date(day + "T12:00:00").toLocaleDateString("en-AU", {
    weekday: short ? "short" : "long",
    day: "numeric",
    month: short ? "short" : "long",
    year:
      short && day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}
export function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}
export function shift(day: string, delta: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + delta);
  return dateKey(date);
}
export type Visit = {
  id: number;
  day: string;
  staff: number;
  start: number;
  length: number;
  patient: number;
  service: number;
  arrived: boolean;
};
const timetable: number[][][] = [
  [
    [480, 45, 0],
    [540, 30, 1],
    [570, 30, 2],
    [615, 45, 3],
    [675, 30, 0],
    [720, 30, 1],
    [810, 60, 3],
    [900, 30, 0],
    [945, 30, 2],
    [1005, 45, 0],
  ],
  [
    [495, 30, 2],
    [525, 60, 3],
    [600, 15, 1],
    [630, 30, 0],
    [660, 45, 1],
    [735, 30, 2],
    [825, 30, 0],
    [870, 45, 0],
    [945, 60, 3],
    [1020, 30, 1],
  ],
  [
    [480, 60, 1],
    [555, 45, 0],
    [615, 45, 1],
    [675, 60, 3],
    [750, 30, 0],
    [840, 45, 1],
    [900, 60, 3],
    [990, 45, 0],
    [1035, 45, 1],
  ],
  [
    [480, 30, 0],
    [525, 30, 2],
    [570, 45, 0],
    [645, 30, 1],
    [690, 45, 2],
    [750, 30, 0],
    [810, 30, 0],
    [870, 45, 1],
    [930, 30, 2],
    [975, 60, 3],
    [1050, 30, 1],
  ],
];
export const breaks = [
  [750, 60],
  [765, 60],
  [780, 60],
  [780, 30],
];
export const initial: Visit[] = [-1, 0, 1, 2, 3].flatMap((offset) =>
  timetable.flatMap((lane, staff) =>
    lane.flatMap(([start, length, service], i) => {
      if (offset && (i + staff + offset) % 3 === 0) return [];
      const index = staff * 11 + i;
      return [
        {
          id: (offset + 1) * 50 + index,
          staff,
          day: shift(today, offset),
          start,
          length,
          patient: (index + offset * 7 + 45) % 45,
          service,
          arrived: offset < 0 || (offset === 0 && start <= 615),
        },
      ];
    }),
  ),
);
export function conflict(v: Visit, visits: Visit[]) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(v.day) ||
    v.day < "1900-01-01" ||
    v.day > "2100-12-31"
  )
    return "Choose a date between 1900 and 2100.";
  if (!times.includes(v.start) || v.start + v.length > 1080)
    return "Choose a time within practice hours (8 am to 6 pm).";
  const overlaps = (start: number, length: number) =>
    v.start < start + length && v.start + v.length > start;
  const [start, length] = breaks[v.staff];
  if (overlaps(start, length)) return "Lunch break · " + span(start, length);
  const other = visits.find(
    (a) =>
      a.id !== v.id &&
      a.day === v.day &&
      (a.staff === v.staff || a.patient === v.patient) &&
      overlaps(a.start, a.length),
  );
  if (other)
    return (
      (other.patient === v.patient
        ? patients[v.patient]
        : clinicians[v.staff][0]) +
      " is booked " +
      span(other.start, other.length) +
      "."
    );
  return "";
}
export function opening(v: Visit, visits: Visit[]) {
  return times.find(
    (t) => t >= v.start && !conflict({ ...v, start: t }, visits),
  );
}
