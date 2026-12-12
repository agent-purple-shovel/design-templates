import { useRef, useState, useEffect } from "react";
export const fps = 24;
export const clipLimit = 12;
export const sourceSeconds = 6;
export type Shot = {
  id: number;
  scene: number;
  start: number;
  end: number;
  title: string | null;
  position: number;
  scale: number;
  look: number;
};
export function shot(id: number, scene: number): Shot {
  return {
    id,
    scene,
    start: 0,
    end: sourceSeconds,
    title: null,
    position: 0,
    scale: 100,
    look: 0,
  };
}
const original = [0, 1, 3, 4, 5].map((scene, i) => ({
  ...shot(i, scene),
  title: i === 0 ? "Japan" : i === 3 ? "Tokyo" : null,
}));
export function lengthOf(clip: Shot) {
  return clip.end - clip.start;
}
export function duration(clips: Shot[]) {
  return clips.reduce((n, c) => n + lengthOf(c), 0);
}
export function clock(seconds: number) {
  const frame = Math.floor(seconds * fps);
  return [
    Math.floor(frame / (fps * 60)),
    Math.floor(frame / fps) % 60,
    frame % fps,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function useEdit() {
  const [clips, set] = useState(original);
  const [time, seek] = useState(2.5);
  const [playing, play] = useState(false);
  const next = useRef(original.length);
  const past = useRef<Shot[][]>([]);
  const future = useRef<Shot[][]>([]);
  const group = useRef("");
  const total = duration(clips);
  const starts = clips.map((_, i) => duration(clips.slice(0, i)));
  const index = starts.filter((t) => time >= t).length - 1;
  const clip = clips[index];
  function scrub(t: number) {
    play(false);
    const bounded = Math.max(0, Math.min(total, Math.round(t * fps) / fps));
    seek(bounded);
  }
  function toggle() {
    if (time >= total) scrub(0);
    play(!playing);
  }
  // Each play starts a fresh clock. Edits and seeks pause it.
  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - time * 1000;
    let handle: number;
    function tick(now: number) {
      const t = Math.max(0, Math.floor(((now - start) * fps) / 1000) / fps);
      seek(Math.min(t, total));
      if (t < total) handle = window.requestAnimationFrame(tick);
      else play(false);
    }
    handle = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(handle);
  }, [playing, total]);
  function focus(i: number) {
    scrub(starts[i]);
  }
  function load(list: Shot[], id: number, offset = 0) {
    const i = Math.max(
      0,
      list.findIndex((c) => c.id === id),
    );
    set(list);
    play(false);
    seek(
      duration(list.slice(0, i)) +
        Math.max(0, Math.min(offset, lengthOf(list[i]) - 1 / fps)),
    );
  }
  function commit(list: Shot[], id: number, key = "", offset = 0) {
    if (!key || key !== group.current)
      past.current = [...past.current.slice(-79), clips];
    group.current = key;
    future.current = [];
    load(list, id, offset);
  }
  function update(patch: Partial<Shot>, key = "") {
    const offset = time - starts[index];
    commit(
      clips.map((c) => (c === clip ? { ...clip, ...patch } : c)),
      clip.id,
      key,
      patch.start !== undefined
        ? 0
        : patch.end !== undefined
          ? patch.end - clip.start - 1 / fps
          : offset,
    );
  }
  function history(undo: boolean) {
    const from = undo ? past : future,
      to = undo ? future : past;
    const list = from.current.pop();
    if (!list) return;
    to.current.push(clips);
    group.current = "";
    load(list, clip.id);
  }
  function move(from: number, to: number) {
    if (to < 0 || to >= clips.length || from === to || !clips[from]) return;
    const list = clips.slice();
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    commit(list, item.id);
  }
  function add(scene: number) {
    if (clips.length >= clipLimit) return;
    const item = shot(next.current++, scene);
    commit([...clips, item], item.id);
  }
  function remove() {
    if (clips.length < 2) return;
    commit(
      clips.filter((c) => c !== clip),
      (clips[index + 1] ?? clips[index - 1]).id,
    );
  }
  return {
    clips,
    clip,
    index,
    starts,
    total,
    time,
    playing,
    toggle,
    scrub,
    focus,
    update,
    move,
    add,
    remove,
    history,
    canUndo: !!past.current.length,
    canRedo: !!future.current.length,
    endGroup: () => {
      group.current = "";
    },
  };
}
export type Editor = ReturnType<typeof useEdit>;
