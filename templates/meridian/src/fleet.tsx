import React, { useId } from "react";
export type Point = [number, number];
export type Vehicle = {
  id: string;
  driver: string;
  colour: string;
  type: "van" | "truck" | "ute";
  speed: number;
  points: Point[];
  waypoint?: number;
  origin?: string;
  destination: string;
  via?: string;
  arrival?: string;
  km?: number;
};
export const fleet: Vehicle[] = [
  {
    id: "VAN-024",
    origin: "Docklands",
    waypoint: 4,
    driver: "Alex Morgan",
    colour: "#e8edf3",
    type: "van",
    speed: 42,
    points: [
      [-399, 86],
      [-300, 50],
      [-244, 50],
      [-232, 45],
      [-155, 17],
      [-125, 100],
      [107, 16],
      [68, -91],
      [176, -130],
      [294, -130],
      [294, -62],
      [391, -62],
    ],
    destination: "Victoria Gardens",
    via: "Flinders Street",
    arrival: "10:54",
    km: 4.8,
  },
  {
    id: "TRK-012",
    origin: "Kensington",
    waypoint: 4,
    driver: "Priya Shah",
    colour: "#f7f8fc",
    type: "truck",
    speed: 36,
    points: [
      [-430, -267],
      [-387, -189],
      [-350, -122],
      [-279, -122],
      [-246, -62],
      [-186, -84],
      [-76, -124],
    ],
    destination: "Queen Victoria Market",
    via: "West Melbourne",
    arrival: "10:51",
    km: 3.5,
  },
  {
    id: "VAN-008",
    driver: "Noah Chen",
    colour: "#2d405b",
    type: "van",
    speed: 0,
    points: [[189, -245]],
    destination: "Carlton",
  },
  {
    id: "UTE-017",
    origin: "Cremorne",
    waypoint: 2,
    driver: "Mia Collins",
    colour: "#dce2e8",
    type: "ute",
    speed: 54,
    points: [
      [412, 340],
      [362, 253],
      [335, 206],
      [335, 109],
      [335, 6],
      [410, 6],
    ],
    destination: "Bridge Road",
    via: "Swan Street",
    arrival: "10:49",
    km: 3.1,
  },
  {
    id: "VAN-031",
    origin: "South Melbourne",
    waypoint: 2,
    driver: "Leo Martin",
    colour: "#88a1b9",
    type: "van",
    speed: 28,
    points: [
      [-88, 362],
      [-126, 291],
      [-160, 228],
      [-198, 158],
      [-125, 132],
      [-70, 112],
    ],
    destination: "Southbank Promenade",
    via: "City Road",
    arrival: "10:50",
    km: 2.9,
  },
  {
    id: "TRK-006",
    driver: "Ruby Wilson",
    colour: "#f4f6fb",
    type: "truck",
    speed: 0,
    points: [[-346, 207]],
    destination: "South Wharf",
  },
  {
    id: "VAN-019",
    origin: "Parkville",
    waypoint: 2,
    driver: "Felix Reid",
    colour: "#e6eaf1",
    type: "van",
    speed: 47,
    points: [
      [19, -389],
      [19, -311],
      [19, -257],
      [19, -198],
      [-7, -149],
      [-47, -135],
    ],
    destination: "Franklin Street",
    via: "Queensberry Street",
    arrival: "10:48",
    km: 2.4,
  },
  {
    id: "UTE-003",
    driver: "Ella Jones",
    colour: "#536277",
    type: "ute",
    speed: -1,
    points: [[404, -285]],
    destination: "Abbotsford",
  },
];
export const jobs = [
  { place: "Fitzroy North", drop: "St Georges Road", time: "13:00" },
  { place: "Port Melbourne", drop: "Bay Street", time: "13:00" },
  { place: "Hawthorn", drop: "Glenferrie Road", time: "14:30" },
  { place: "Brunswick", drop: "Sydney Road", time: "14:30" },
];
export const initial = [0, 1, 3, 4];
export const status = (v: Vehicle) =>
  v.speed > 0 ? "Moving" : v.speed === 0 ? "Idle" : "Offline";
export function canAssign(roster: number[], job: number, index: number) {
  return (
    !!jobs[job] &&
    !!fleet[index] &&
    fleet[index].speed >= 0 &&
    !roster.some((who, i) => who === index && jobs[job].time === jobs[i].time)
  );
}
// Each replay covers the minute leading up to the fleet snapshot.
export function position(v: Vehicle, second: number) {
  const i = v.waypoint ?? 0;
  const [x, y] = v.points[i];
  const [a, b] = v.points[i - 1] ?? [x, y];
  const [c, d] = v.points[i + 1] ?? [x, y];
  const t = second / 60;
  return {
    x: a + (x - a) * t,
    y: b + (y - b) * t,
    angle:
      90 +
      (Math.atan2(
        second === 60 ? d - y : y - b,
        second === 60 ? c - x : x - a,
      ) *
        180) /
        Math.PI,
    i,
  };
}

export function VehicleArt({ v }: { v: Vehicle }) {
  const id = "meridian-paint" + useId().replace(/:/g, "");
  const truck = v.type === "truck",
    ute = v.type === "ute";
  return (
    <svg aria-hidden="true" width="59" height="36" viewBox="0 0 96 56">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".12" stopColor={v.colour} />
          <stop offset=".68" stopColor={v.colour} />
          <stop offset="1" stopColor="#798a9d" />
        </linearGradient>
      </defs>
      <ellipse fill="#293b5c" opacity=".18" cx="48" cy="47" rx="45" ry="3" />
      <g
        stroke="#627086"
        strokeWidth=".8"
        strokeLinejoin="round"
        fill={`url(#${id})`}
      >
        {truck ? (
          <>
            <rect x="3" y="6" width="55" height="31" rx="1.5" />
            <path d="M61 42V16H76L87 29V42Z" />
            <path stroke="#b5bfca" d="M5 9H56M5 32H56M5 34H56" />
            <path fill="#253447" d="M64 19H75L83 29H64Z" />
          </>
        ) : ute ? (
          <>
            <path d="M4 43V25H34L37 15H59L72 26L87 29L91 42Z" />
            <path fill="#22364d" d="M38 25L40 17H47V25ZM50 17H58L68 25H50Z" />
            <path d="M34 25V41M49 26V41M69 26V41M4 25H33" />
          </>
        ) : (
          <>
            <path d="M5 42V14Q5 9 10 9H56Q61 9 65 14L75 26L85 29Q89 30 89 42Z" />
            <path d="M53 13H61L72 26H54Z" fill="#26374a" />
            <path
              stroke="#7e8b9a"
              fill="none"
              d="M50 11V41M69 27V41M11 14H46V26H11ZM10 31H45"
            />
            <path d="M60 14L69 25H65L56 14Z" fill="#7b93a8" stroke="none" />
          </>
        )}
      </g>
      <path d="M4 39H90V44H4Z" fill="#374152" />
      <path
        stroke="#384458"
        strokeWidth="2"
        d={truck ? "M64 32h5" : "M54 30h5"}
      />
      <rect x="4" y="29" width="3" height="8" fill="#e95437" />
      <rect x="84" y="32" width="5" height="3" rx="1" fill="#fff9d5" />
      {[21, 73].map((x) => (
        <g key={x}>
          <circle cx={x} cy="42" r="9.2" fill="#182234" />
          <circle
            cx={x}
            cy="42"
            r="5.6"
            fill="#c9d2dd"
            stroke="#4e5763"
            strokeWidth="2"
          />
          <circle cx={x} cy="42" r="2.6" fill="#616e80" />
        </g>
      ))}
    </svg>
  );
}
