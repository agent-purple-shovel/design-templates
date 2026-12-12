export const names = [
  "Kick",
  "Snare",
  "Closed hat",
  "Open hat",
  "Bass",
  "Pluck",
];
export const beats = [
  {
    title: "Midnight Drive",
    tempo: 118,
    swing: 12,
    rows: [
      [1, 5, 9, 12, 13],
      [5, 13, 16],
      [1, 3, 4, 7, 9, 11, 12, 15],
      [3, 7, 11, 15],
      [1, 4, 7, 9, 12, 15],
      [3, 6, 8, 11, 14, 16],
    ],
  },
  {
    title: "Glass Harbour",
    tempo: 96,
    swing: 24,
    rows: [
      [1, 4, 8, 10, 12],
      [5, 13],
      [1, 3, 6, 7, 9, 11, 14, 15, 16],
      [8, 12],
      [1, 7, 10, 14],
      [2, 5, 8, 9, 12, 16],
    ],
  },
  {
    title: "Solar Transit",
    tempo: 132,
    swing: 0,
    rows: [
      [1, 5, 9, 13],
      [5, 8, 13, 15],
      [2, 4, 6, 8, 10, 12, 14, 16],
      [3, 7, 11, 15],
      [1, 3, 6, 9, 11, 14],
      [1, 4, 7, 10, 13, 16],
    ],
  },
];
export function createScore(index: number) {
  const { tempo, swing, rows } = beats[index];
  return {
    index,
    volume: 80,
    tempo,
    swing,
    tracks: rows.map((steps, i) => ({
      steps,
      level: [86, 72, 54, 45, 78, 62][i],
      mute: false,
      solo: false,
    })),
  };
}
export type Score = ReturnType<typeof createScore>;
export type Track = Score["tracks"][number];
export function audible(tracks: Track[], track: Track) {
  return !track.mute && (track.solo || !tracks.some((t) => t.solo));
}
export function duration(score: Score, step: number) {
  return (15 / score.tempo) * (1 + ((step % 2 ? 1 : -1) * score.swing) / 100);
}
