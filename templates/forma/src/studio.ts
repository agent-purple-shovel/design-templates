import { useRef, useState } from "react";
import { initial, type Layer } from "./artwork";

export type Point = { x: number; y: number };
export type View = Point & { scale: number };
export function zoom(
  view: View,
  factor: number,
  anchor: Point = { x: 0, y: 0 },
): View {
  const scale = Math.max(0.1, Math.min(5, view.scale * factor));
  return {
    scale,
    x: anchor.x + ((view.x - anchor.x) * scale) / view.scale,
    y: anchor.y + ((view.y - anchor.y) * scale) / view.scale,
  };
}
export function resize(
  layer: Layer,
  dx: number,
  dy: number,
  sx: number,
  sy: number,
) {
  const angle = (layer.angle * Math.PI) / 180,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const w = Math.round(
    Math.max(10, Math.min(2000, layer.w + sx * (dx * c + dy * s))),
  );
  const h = Math.round(
    Math.max(10, Math.min(2000, layer.h + sy * (dy * c - dx * s))),
  );
  const dw = w - layer.w,
    dh = h - layer.h;
  return {
    w,
    h,
    x: Math.round(layer.x + (dw * sx * c - dh * sy * s - dw) / 2),
    y: Math.round(layer.y + (dw * sx * s + dh * sy * c - dh) / 2),
  };
}
type Snapshot = { items: Layer[]; selected: string };
export function useStudio() {
  const [state, set] = useState<Snapshot>({
    items: initial,
    selected: "Flower",
  });
  const past = useRef<Snapshot[]>([]),
    future = useRef<Snapshot[]>([]);
  const group = useRef("");
  const count = useRef(0);
  const { items, selected } = state;
  const current = items.find((l) => l.id === selected);
  function select(id: string) {
    group.current = "";
    set((s) => ({ ...s, selected: id }));
  }
  function commit(items: Layer[], id = selected, key = "") {
    if (!key || group.current !== key)
      past.current = [
        ...past.current.slice(-59),
        { ...state, selected: key ? id : selected },
      ];
    group.current = key;
    future.current = [];
    set({ items, selected: id });
  }
  function update(patch: Partial<Layer>, key = "", id = selected) {
    const original = items.find((l) => l.id === id);
    if (
      !original ||
      Object.entries(patch).every(([p, v]) => original[p as keyof Layer] === v)
    )
      return;
    const next = { ...original, ...patch };
    for (const axis of ["x", "y"] as const)
      next[axis] = Math.min(2000, Math.max(-2000, next[axis]));
    commit(
      items.map((l) => (l === original ? next : l)),
      id,
      key,
    );
  }
  function travel(redo = false) {
    const [from, to] = redo
      ? [future.current, past.current]
      : [past.current, future.current];
    const target = from.pop();
    if (target) {
      group.current = "";
      to.push(state);
      set(target);
    }
  }
  function add(l: Layer) {
    const id = "layer-" + ++count.current;
    commit([...items, { ...l, id }], id);
  }
  function reorder(index: number) {
    if (!current) return;
    const next = items.filter((l) => l !== current);
    next.splice(index, 0, current);
    commit(next);
  }
  return {
    items,
    current,
    select,
    add,
    update,
    reorder,
    travel,
    canUndo: !!past.current.length,
    canRedo: !!future.current.length,
    duplicate: () =>
      current &&
      add({
        ...current,
        x: Math.min(2000, current.x + 15),
        y: Math.min(2000, current.y + 15),
      }),
    remove: () =>
      current &&
      commit(
        items.filter((l) => l !== current),
        "",
      ),
  };
}
