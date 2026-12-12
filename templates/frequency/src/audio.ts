import { useRef, useState, useEffect } from "react";

export const sets = [
  {
    name: "Nova Kai",
    style: "Peak techno",
    bpm: 138,
    root: 55,
    notes: [0, 7, 12, 10, 3, 7, 15, 12],
    start: 21,
    day: 0,
    stage: "Grid",
  },
  {
    name: "Vanta",
    style: "Electro",
    bpm: 126,
    root: 49,
    notes: [12, 0, 3, 5, 0, 15, 7, 10],
    start: 17,
    day: 0,
    stage: "Grid",
  },
  {
    name: "Sine Relay",
    style: "Deep house",
    bpm: 119,
    root: 65,
    notes: [0, 4, 7, 11, 14, 11, 7, 4],
    start: 18,
    day: 0,
    stage: "Vault",
  },
  {
    name: "Ossa",
    style: "Dub techno",
    bpm: 123,
    root: 46,
    notes: [0, 3, 10, 14, 3, 10, 14, 17],
    start: 19,
    day: 0,
    stage: "Grid",
  },
  {
    name: "Minor Arc",
    style: "Ambient",
    bpm: 92,
    root: 73,
    notes: [0, 7, 11, 19, 16, 14, 9, 4],
    start: 17,
    day: 1,
    stage: "Vault",
  },
  {
    name: "Kinetic FM",
    style: "Breaks",
    bpm: 132,
    root: 52,
    notes: [0, 12, 3, 0, 10, 7, 5, 15],
    start: 18,
    day: 1,
    stage: "Grid",
  },
  {
    name: "Delta Lux",
    style: "Trance",
    bpm: 144,
    root: 61,
    notes: [0, 7, 12, 15, 19, 15, 12, 7],
    start: 19,
    day: 1,
    stage: "Vault",
  },
  {
    name: "Axon",
    style: "Acid techno",
    bpm: 141,
    root: 44,
    notes: [12, 1, 12, 13, 7, 0, 8, 15],
    start: 21,
    day: 1,
    stage: "Vault",
  },
];

// Schedule a short lookahead on the audio clock so render jitter cannot move the beat.
function sequencer(
  context: AudioContext,
  index: number,
  analyser: AnalyserNode,
) {
  const { root, bpm, notes } = sets[index];
  const step = 15 / bpm;
  let next = context.currentTime + 0.03;
  let count = 0;
  function tone(
    type: OscillatorType,
    hz: number,
    endHz: number,
    level: number,
    length: number,
    attack = 0.006,
  ) {
    const voice = context.createOscillator();
    const volume = context.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(hz, next);
    voice.frequency.exponentialRampToValueAtTime(endHz, next + length * 0.35);
    volume.gain.setValueAtTime(0, next);
    volume.gain.linearRampToValueAtTime(level, next + attack);
    volume.gain.exponentialRampToValueAtTime(0.0001, next + length);
    voice.connect(volume).connect(analyser);
    voice.start(next);
    voice.stop(next + length);
  }
  return () => {
    next = Math.max(next, context.currentTime);
    while (next < context.currentTime + 0.15) {
      const i = count % 16;
      const bass =
        root * 2 ** ([0, -2, 3, -5][Math.floor(count / 32) % 4] / 12);
      const pitch = bass * 4 * 2 ** (notes[Math.floor(i / 2)] / 12);
      if (index === 4) {
        if (i % 4 === 0)
          tone("sine", pitch, pitch * 1.003, 0.08, step * 14, step * 2);
      } else {
        if (index === 5 ? [0, 6, 10].includes(i) : i % 4 === 0)
          tone("sine", 155, 43, 0.27, 0.29);
        if (i % 4 === 2 || i === 15)
          tone("triangle", bass, bass, 0.14, step * 2);
        if (i % 2 === 0 || count % 64 > 55)
          tone(
            index % 2 ? "sawtooth" : "triangle",
            pitch,
            pitch,
            0.045,
            step * (index === 3 ? 5 : 2),
          );
        if (i % 4 === 2 || i === 13)
          for (const hz of [5870, 7210, 9840])
            tone("sine", hz, hz * 0.86, 0.012, 0.055, 0.001);
      }
      if (i === 0)
        for (const interval of [0, 7, 15]) {
          const chord = bass * 2 * 2 ** (interval / 12);
          tone("sine", chord, chord * 1.006, 0.046, step * 20, step * 4);
        }
      next += step;
      count++;
    }
  };
}

export function usePreview() {
  const [selected, select] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const current = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const timer = useRef<number | undefined>(undefined);
  function release() {
    window.clearInterval(timer.current);
    analyser.current = null;
    const previous = current.current;
    current.current = null;
    if (previous) void previous.close().catch(() => {});
  }
  useEffect(() => release, []);
  async function preview(index: number, play: boolean) {
    release();
    select(index);
    setError(false);
    setPlaying(play);
    if (!play) return;
    let context: AudioContext | null = null;
    try {
      context = new window.AudioContext();
      current.current = context;
      await context.resume();
      if (current.current !== context) return;
      const meter = context.createAnalyser();
      meter.fftSize = 1024;
      meter.smoothingTimeConstant = 0.42;
      meter.connect(context.destination);
      analyser.current = meter;
      const sequence = sequencer(context, index, meter);
      sequence();
      timer.current = window.setInterval(sequence, 60);
    } catch {
      if (current.current !== context) return;
      release();
      setPlaying(false);
      setError(true);
    }
  }
  return { selected, playing, error, preview, analyser };
}
