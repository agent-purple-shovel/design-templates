import {
  BedDouble,
  Sofa,
  CookingPot,
  Monitor,
  Sunset,
  Sunrise,
  MoonStar,
  Clapperboard,
} from "lucide-react";

export const rooms = [
  { name: "Living room", Icon: Sofa, x: 15, y: 36 },
  { name: "Bedroom", Icon: BedDouble, x: 50, y: 6 },
  { name: "Kitchen", Icon: CookingPot, x: 85, y: 36 },
  { name: "Study", Icon: Monitor, x: 50, y: 91 },
];
export const tones = ["Warm", "Natural", "Cool"];
export type Room = {
  level: number;
  tone: number;
  temperature: number;
  climate: boolean;
};
export type Scene = { name: string; Icon: typeof Sunset; settings: Room[] };
function room(
  level: number,
  temperature: number,
  tone = 0,
  climate = true,
): Room {
  return { level, temperature, tone, climate };
}
export const scenes: Scene[] = [
  {
    name: "Evening",
    Icon: Sunset,
    settings: [
      room(80, 22),
      room(48, 20),
      room(90, 21, 1),
      room(0, 21, 2, false),
    ],
  },
  {
    name: "Movie night",
    Icon: Clapperboard,
    settings: [
      room(22, 21),
      room(0, 20, 0, false),
      room(12, 20),
      room(0, 21, 2, false),
    ],
  },
  {
    name: "Good night",
    Icon: MoonStar,
    settings: [
      room(0, 20, 0, false),
      room(16, 19),
      room(0, 21, 1, false),
      room(0, 20, 1, false),
    ],
  },
  {
    name: "Morning",
    Icon: Sunrise,
    settings: [
      room(65, 21, 1),
      room(85, 21, 1),
      room(100, 22, 2),
      room(90, 22, 2),
    ],
  },
];
