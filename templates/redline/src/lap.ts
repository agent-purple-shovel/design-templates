export const splits = [0, 28.46, 59.78, 88.19];
export const reference = [28.89, 31.08, 28.62];
export const duration = splits[3];
export const names = ["Pit straight", "The hairpins", "Summit run"];
export const views = ["Director", "Trackside", "Chase", "Onboard"];
export function stamp(t: number) {
  const ms = Math.round(t * 1000);
  return [Math.floor(ms / 60000), Math.floor(ms / 1000) % 60, ms % 1000]
    .map((v, i) => String(v).padStart(i === 2 ? 3 : 2, "0"))
    .join(":")
    .replace(/:(\d{3})$/, ".$1");
}
const knots = [
  [0, 247],
  [5, 306],
  [9, 131],
  [14, 218],
  [17, 116],
  [24, 257],
  [28, 172],
  [31, 208],
  [35, 80],
  [41, 215],
  [44, 94],
  [48, 184],
  [51, 106],
  [57, 250],
  [60, 221],
  [65, 293],
  [69, 123],
  [74, 224],
  [77, 97],
  [83, 190],
  [duration, 247],
];
function sample(t: number) {
  let metres = 0;
  for (let i = 1; i < knots.length; i++) {
    const [start, s] = knots[i - 1],
      [end, e] = knots[i];
    const elapsed = Math.min(t, end) - start;
    const speed = s + ((e - s) * elapsed) / (end - start);
    metres += (elapsed * (speed + s)) / 7.2;
    if (t <= end) return { speed: Math.round(speed), metres };
  }
  throw Error("Outside lap");
}
export const lengthMetres = sample(duration).metres;
// Each pair sets the cut time and the camera used up to it.
const cuts = [
  [6, 1],
  [17, 2],
  [24, 3],
  [32, 1],
  [45, 3],
  [53, 2],
  [61, 1],
  [72, 2],
  [82, 3],
];
export function frame(seconds: number, view: number) {
  const time = Math.max(0, Math.min(seconds, duration));
  const { speed, metres } = sample(time);
  const gear = Math.min(7, Math.floor((speed + 8) / 42) + 1);
  const sector = time < splits[1] ? 0 : time < splits[2] ? 1 : 2;
  const camera = view || cuts.find(([until]) => time < until)?.[1] || 1;
  return { time, speed, gear, metres, sector, camera };
}

// Sample a closed cardinal spline at near-equal distances for the locator.
const points = [
  [16, 62],
  [82, 62],
  [116, 36],
  [174, 31],
  [177, 13],
  [115, 9],
  [89, 32],
  [67, 20],
  [48, 42],
  [16, 39],
  [6, 51],
];
function coord(i: number, axis: number, t: number) {
  const [a, b, c, d] = [-1, 0, 1, 2].map(
    (j) => points[(i + j + points.length) % points.length][axis],
  );
  return (
    b +
    0.5 *
      t *
      (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  );
}
let distance = 0;
let last = points[0];
const route = Array.from({ length: points.length * 30 + 1 }, (_, i) => {
  const xy = [0, 1].map((axis) =>
    coord(Math.floor(i / 30), axis, (i % 30) / 30),
  );
  distance += Math.hypot(xy[0] - last[0], xy[1] - last[1]);
  last = xy;
  return { xy, distance };
});
export const outline = route.map((p) => p.xy.join(",")).join(" ");
export function locationAt(m: number) {
  const target = (m / lengthMetres) * distance;
  const i = route.findIndex((p) => p.distance >= target);
  if (i <= 0) return points[0];
  const p = route[i - 1],
    q = route[i];
  return p.xy.map(
    (v, a) =>
      v + ((q.xy[a] - v) * (target - p.distance)) / (q.distance - p.distance),
  );
}
