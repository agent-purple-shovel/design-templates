export const towns = ["Sorrento", "Positano", "Amalfi", "Ravello", "Capri"];
export const dates = ["Sat 12", "Sun 13", "Mon 14", "Tue 15", "Wed 16"];
export const kinds = ["Café", "Sight", "Beach", "Meal", "Boat", "Stay"];
export type Stop = {
  id: number;
  day: number;
  title: string;
  place: string;
  kind: number;
  start: number;
  duration: number;
  cost: number;
  paid: boolean;
  x: number;
  y: number;
};
export type Trip = { stops: Stop[]; budget: number };
export function money(n: number) {
  return "€" + n.toLocaleString("en-AU");
}
export function clock(n: number) {
  return [Math.floor(n / 60), n % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
export function onDay(stops: Stop[], day: number) {
  return stops.filter((s) => s.day === day).sort((a, b) => a.start - b.start);
}
export function walk(a: Stop, b: Stop) {
  return Math.max(2, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 11));
}
export function gap(a: Stop, b: Stop) {
  return b.start - a.start - a.duration - walk(a, b);
}
export function resolve(list: Stop[]) {
  const next: Stop[] = [];
  for (const stop of list) {
    const prev = next.at(-1);
    const start = stop.start + (prev ? Math.max(0, -gap(prev, stop)) : 0);
    if (start + stop.duration > 1440) return null;
    next.push({ ...stop, start });
  }
  return next;
}
export function reorder(list: Stop[], from: number, to: number) {
  const next = list.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next.map((s, i) => ({ ...s, start: list[i].start }));
}
export function replace(stops: Stop[], changes: Stop[]) {
  return [
    ...stops.filter((s) => !changes.some((c) => c.id === s.id)),
    ...changes,
  ];
}
export function newStop(trip: Trip, day: number): Stop {
  const list = onDay(trip.stops, day);
  const last = list.at(-1);
  const id = Math.max(0, ...trip.stops.map((s) => s.id)) + 1;
  return {
    id,
    day,
    title: "",
    place: "",
    kind: 1,
    start: last ? Math.min(1380, last.start + last.duration + 30) : 540,
    duration: 60,
    cost: 0,
    paid: false,
    x: 70 + ((id * 109) % 300),
    y: 48 + ((id * 53) % 82),
  };
}
let serial = 0;
function stop(
  day: number,
  title: string,
  place: string,
  kind: number,
  start: number,
  duration: number,
  cost: number,
  paid: boolean,
  x: number,
  y: number,
): Stop {
  return {
    id: ++serial,
    day,
    title,
    place,
    kind,
    start,
    duration,
    cost,
    paid,
    x,
    y,
  };
}
export const initial: Trip = {
  budget: 1800,
  stops: [
    stop(
      0,
      "Check in at Villa Stella",
      "Marina Piccola",
      5,
      540,
      60,
      480,
      true,
      310,
      87,
    ),
    stop(
      0,
      "Lemon grove tour",
      "Via degli Aranci",
      1,
      660,
      90,
      54,
      true,
      191,
      50,
    ),
    stop(
      0,
      "Dinner at La Vela",
      "Marina Grande",
      3,
      1140,
      120,
      86,
      true,
      74,
      148,
    ),
    stop(
      1,
      "Breakfast at Casa Alba",
      "Via Cristoforo Colombo",
      0,
      510,
      60,
      24,
      true,
      328,
      58,
    ),
    stop(
      1,
      "Santa Maria Assunta",
      "Piazza Flavio Gioia",
      1,
      600,
      45,
      0,
      false,
      211,
      89,
    ),
    stop(
      1,
      "Spiaggia Grande",
      "Positano Beach",
      2,
      690,
      90,
      40,
      true,
      263,
      166,
    ),
    stop(
      1,
      "Lunch at Da Nino",
      "Via del Brigantino",
      3,
      765,
      75,
      68,
      false,
      126,
      132,
    ),
    stop(1, "Sunset sail", "Positano Pier", 4, 1080, 120, 160, true, 62, 186),
    stop(2, "Duomo di Amalfi", "Piazza Duomo", 1, 570, 60, 12, false, 242, 72),
    stop(
      2,
      "Sfogliatelle & espresso",
      "Via Lorenzo",
      0,
      660,
      45,
      14,
      false,
      89,
      108,
    ),
    stop(2, "Atrani beach", "Lido Azzurro", 2, 840, 150, 36, false, 341, 124),
    stop(
      3,
      "Villa Rufolo gardens",
      "Piazza Centrale",
      1,
      600,
      90,
      18,
      false,
      75,
      94,
    ),
    stop(3, "Terrace lunch", "Via Roma", 3, 750, 90, 74, false, 281, 53),
    stop(
      3,
      "Villa Cimbrone",
      "Via Santa Chiara",
      1,
      960,
      60,
      20,
      false,
      199,
      141,
    ),
    stop(
      4,
      "Boat to the Blue Grotto",
      "Marina Grande",
      4,
      540,
      120,
      96,
      true,
      96,
      159,
    ),
    stop(
      4,
      "Caprese on the square",
      "Piazzetta di Capri",
      3,
      750,
      60,
      45,
      false,
      191,
      93,
    ),
    stop(
      4,
      "Faraglioni lookout",
      "Via Tragara",
      1,
      930,
      60,
      0,
      false,
      317,
      114,
    ),
  ],
};

// Place illustrative pins on land, keeping nearby numbers legible after day moves.
export function position(stops: Stop[], item: Stop) {
  const neighbours = stops.filter(
    (s) => s.day === item.day && s.id !== item.id,
  );
  function clearance(x: number, y: number) {
    return Math.min(...neighbours.map((s) => Math.hypot(x - s.x, y - s.y)));
  }
  if (clearance(item.x, item.y) >= 36) return item;
  let best = 0;
  let point = item;
  for (let x = 36; x <= 372; x += 24) {
    for (let y = 28; y <= 148; y += 24) {
      const distance = clearance(x, y);
      if (distance > best) {
        point = { ...item, x, y };
        best = distance;
      }
    }
  }
  return point;
}
