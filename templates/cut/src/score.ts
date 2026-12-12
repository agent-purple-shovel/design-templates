import { useEffect, useRef, useState } from "react";

// Eight seconds of plucked pentatonic notes, repeated under the picture.
function compose(ctx: AudioContext) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, rate * 8, rate);
  const data = buffer.getChannelData(0);
  function note(at: number, hz: number, volume: number) {
    for (let i = 0; i < rate * 3; i++) {
      const t = i / rate;
      const phase = t * hz * 2 * Math.PI;
      const env = Math.min(1, t * 60) * Math.exp(-t * 2.3);
      data[(Math.round(at * rate) + i) % data.length] +=
        volume * env * (Math.sin(phase) + 0.25 * Math.sin(phase * 2.005));
    }
  }
  [
    294, 440, 587, 660, 494, 440, 330, 392, 294, 330, 440, 494, 392, 330, 220,
    247,
  ].forEach((f, i) => {
    note(i / 2, f, 0.11);
    note(i / 2 + 0.375, f, 0.025);
    if (i % 4 === 0) note(i / 2, f / 4, 0.16);
  });
  return buffer;
}
export function useScore(playing: boolean, time: number) {
  const audio = useRef<AudioContext | null>(null);
  const music = useRef<AudioBuffer | null>(null);
  const [muted, mute] = useState(false);
  function enable() {
    if (!window.AudioContext) return;
    audio.current ??= new AudioContext();
    void audio.current.resume();
  }
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const ctx = audio.current;
    if (!playing || muted || !ctx) return;
    const sound = ctx.createBufferSource();
    music.current ??= compose(ctx);
    sound.buffer = music.current;
    sound.loop = true;
    sound.connect(ctx.destination);
    sound.start(0, time % 8);
    return () => {
      sound.stop();
      sound.disconnect();
    };
  }, [playing, muted]);
  return {
    muted,
    enable,
    toggleSound: () => {
      if (muted) enable();
      mute(!muted);
    },
  };
}
