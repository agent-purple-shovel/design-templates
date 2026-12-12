// Both plates use a 1440 × 480 print. Coordinates mark the foot of each pin.
export const locations = {
  scale: { x: 244, y: 272, era: "yard" },
  signal: { x: 873, y: 152, era: "garden" },
  arches: { x: 1280, y: 267, era: "garden" },
} as const;
export type Place = keyof typeof locations;
export function frame(place: Place | null, phone: boolean) {
  const width = phone ? (place ? 570 : 740) : place ? 1080 : 1440;
  const centre = place ? locations[place].x : 720;
  const left = Math.max(0, Math.min(1440 - width, centre - width / 2));
  return { width, left };
}
