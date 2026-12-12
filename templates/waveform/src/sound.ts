import { useEffect, useRef, useState } from "react";
import { audible, duration, type Score } from "./score";

const notes = [0, 7, 12, 3, 10, 15, 7, 14, -5, 10, 7, 2, -2, 14, 3, 7];

function hit(
  ctx: AudioContext,
  noise: AudioBuffer,
  out: AudioNode,
  i: number,
  step: number,
  time: number,
) {
  const tone = (
    hz: number,
    end: number,
    length: number,
    peak: number,
    wave: OscillatorType = "sine",
  ) => {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, time);
    osc.frequency.exponentialRampToValueAtTime(
      end,
      time + Math.min(length, 0.085),
    );
    envelope(osc, osc, length, peak);
  };
  function envelope(
    source: AudioScheduledSourceNode,
    node: AudioNode,
    length: number,
    peak: number,
  ) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    node.connect(gain).connect(out);
    source.start(time);
    source.stop(time + length);
  }
  if (i === 0) return tone(162, 46, 0.44, 0.91);
  if (i <= 3) {
    if (i === 1) tone(235, 153, 0.18, 0.33);
    const hiss = ctx.createBufferSource();
    hiss.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = i === 1 ? "bandpass" : "highpass";
    filter.frequency.value = i === 1 ? 1900 : 7200;
    hiss.connect(filter);
    return envelope(
      hiss,
      filter,
      [0, 0.23, 0.058, 0.38][i],
      i === 1 ? 0.68 : 0.35,
    );
  }
  const pitch = 55 * 2 ** (notes[step - 1] / 12);
  if (i === 4) {
    tone(pitch, pitch, 0.42, 0.52, "triangle");
    tone(pitch * 2, pitch * 2, 0.22, 0.12);
  } else {
    tone(pitch * 4, pitch * 4, 0.45, 0.28);
    tone(pitch * 8.01, pitch * 8.01, 0.21, 0.09);
  }
}

function engine(
  ctx: AudioContext,
  initial: Score,
  first: number,
  show: (step: number) => void,
  meters: (HTMLSpanElement | null)[],
) {
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const channels = initial.tracks.map(() => {
    const gain = ctx.createGain();
    const meter = ctx.createAnalyser();
    meter.fftSize = 2048;
    gain.connect(meter).connect(master);
    return { gain, meter };
  });
  const noise = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * 0.4),
    ctx.sampleRate,
  );
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  let score = initial;
  let next = ctx.currentTime + 0.025;
  let step = first;
  const queue: { step: number; time: number }[] = [];
  const data = new Float32Array(2048);
  function tick() {
    channels.forEach(({ meter }, i) => {
      meter.getFloatTimeDomainData(data);
      let peak = 0;
      for (const sample of data) peak = Math.max(peak, Math.abs(sample));
      meters[i]?.style.setProperty(
        "--waveform-peak",
        Math.round(100 * Math.sqrt(Math.min(1, peak))) + "%",
      );
    });
    const now = ctx.currentTime;
    if (next < now) next = now + 0.005;
    while (next < now + 0.09) {
      const current = step;
      score.tracks.forEach((track, i) => {
        if (track.steps.includes(current))
          hit(ctx, noise, channels[i].gain, i, current, next);
      });
      queue.push({ step, time: next });
      next += duration(score, current);
      step = (step % 16) + 1;
    }
    while (queue.length && queue[0].time <= now) show(queue.shift()!.step);
  }
  const timer = window.setInterval(tick, 20);
  return {
    update(value: Score) {
      score = value;
      master.gain.setTargetAtTime(value.volume / 210, ctx.currentTime, 0.005);
      channels.forEach(({ gain }, i) => {
        const track = score.tracks[i];
        gain.gain.setTargetAtTime(
          audible(score.tracks, track) ? track.level / 100 : 0,
          ctx.currentTime,
          0.005,
        );
      });
    },
    dispose() {
      window.clearInterval(timer);
      master.disconnect();
    },
  };
}

type Session = { ctx: AudioContext; player?: ReturnType<typeof engine> };
export function useTransport(score: Score) {
  const meters = useRef<(HTMLSpanElement | null)[]>([]);
  const active = useRef<Session | null>(null);
  const latest = useRef(score);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    latest.current = score;
    active.current?.player?.update(score);
  }, [score]);
  function release() {
    const session = active.current;
    active.current = null;
    session?.player?.dispose();
    if (session && session.ctx.state !== "closed")
      void session.ctx.close().catch(() => {});
  }
  useEffect(() => release, []);
  function stop() {
    release();
    setPlaying(false);
    setStep(0);
    setError(false);
  }
  async function toggle() {
    if (active.current) {
      release();
      setPlaying(false);
      return;
    }
    setError(false);
    let ctx: AudioContext | undefined;
    try {
      ctx = new AudioContext();
      const session: Session = { ctx };
      active.current = session;
      setPlaying(true);
      await ctx.resume();
      if (active.current !== session) return;
      const settings = latest.current;
      session.player = engine(
        ctx,
        settings,
        (step % 16) + 1,
        setStep,
        meters.current,
      );
      session.player.update(settings);
    } catch {
      if (ctx && active.current?.ctx !== ctx) return;
      stop();
      setError(true);
    }
  }
  return { playing, step, error, toggle, stop, meters };
}
