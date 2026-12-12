import { useLayoutEffect, useState, useRef, type PointerEvent } from "react";
import {
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  Type,
  Circle,
  Minus,
  Plus,
  Maximize,
  PanelRight,
  Play,
  X,
  Keyboard,
  SlidersHorizontal,
  ChevronDown,
  Layers,
} from "lucide-react";
import { Button, Field, Inspector, type Panel } from "./Inspector";
import { Print, W, H, bounds, label, shape, type Layer } from "./artwork";
import { useStudio, resize, zoom, type View, type Point } from "./studio";
import "./forma.css";

type Gesture = {
  origin: Point;
  view: View;
  layer?: Layer;
  sx: number;
  sy: number;
  key: string;
  distance?: number;
};
const directions: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
const shortcuts = [
  ["Select / Hand", "V / H"],
  ["Pan", "Hand + arrows"],
  ["Zoom", "− / +"],
  ["Fit poster", "0"],
  ["Move layer", "Arrows"],
  ["Larger step", "Shift"],
  ["Resize", "Alt + arrows"],
  ["Duplicate", "Ctrl / ⌘ D"],
  ["Undo", "Ctrl / ⌘ Z"],
  ["Redo", "Ctrl / ⌘ Shift Z"],
  ["Clear selection", "Esc"],
];
export default function App() {
  const studio = useStudio();
  const { items, current, select, update, travel, duplicate, remove } = studio;
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1 });
  const [size, setSize] = useState({ w: 1200, h: 800 });
  const [hand, setHand] = useState(false);
  const [tab, setTab] = useState<Panel>("Properties");
  const [visible, setVisible] = useState<boolean>();
  const [preview, setPreview] = useState(false);
  const [popup, pop] = useState<"name" | "help" | null>(null);
  const [name, rename] = useState("Groove Festival");
  const compact = size.w < 950;
  const panel = visible ?? !compact;
  const gesture = useRef<Gesture | null>(null);
  const touches = useRef(new Map<number, Point>());
  const sheet = compact && panel && !preview;
  const inset = panel && !compact && !preview ? 85 : 0;
  const fit = Math.max(
    0.1,
    Math.min(
      (size.w - (compact ? 40 : 470)) / W,
      (size.h - (compact ? 252 : 190)) / H,
      1.55,
    ),
  );
  const base = { x: 0, y: 0, scale: fit };
  const camera =
    preview || sheet
      ? {
          x: 0,
          y: 0,
          scale: Math.min(
            (size.w - 32) / W,
            (sheet ? size.h * 0.5 - 94 : size.h - 98) / H,
          ),
        }
      : view;
  const width = camera.scale * W,
    height = camera.scale * H;
  const centre = {
    x: size.w / 2 - inset,
    y: sheet
      ? size.h * 0.25 + 34
      : size.h / 2 + (preview ? 20 : compact ? -28 : 12),
  };

  function insert(text: boolean) {
    studio.add(text ? label : shape);
    setHand(false);
    setView(base);
    setTab("Properties");
    setVisible(true);
  }
  useLayoutEffect(() => {
    const element = root.current!;
    const stage = element.querySelector(".forma-stage")!;
    function preventScroll(e: Event) {
      e.preventDefault();
    }
    stage.addEventListener("wheel", preventScroll, { passive: false });
    if (typeof ResizeObserver === "undefined")
      return () => stage.removeEventListener("wheel", preventScroll);
    const observer = new ResizeObserver(() => {
      setSize({ w: element.clientWidth, h: element.clientHeight });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      stage.removeEventListener("wheel", preventScroll);
    };
  }, []);
  useLayoutEffect(() => {
    setView({ x: 0, y: 0, scale: fit });
  }, [fit]);
  function point(e: Point) {
    const rect = root.current!.getBoundingClientRect();
    return { x: e.x - rect.left - centre.x, y: e.y - rect.top - centre.y };
  }
  function pinch() {
    const [a, b] = touches.current.values();
    return {
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.button !== 1) return;
    root.current?.focus({ preventScroll: true });
    pop(null);
    if (sheet) {
      setVisible(false);
      return;
    }
    const origin = { x: e.clientX, y: e.clientY };
    touches.current.set(e.pointerId, origin);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const target = e.target as Element;
    const handle = target.closest<HTMLElement>("[data-corner]")?.dataset.corner;
    const id = handle
      ? current?.id
      : target.closest<SVGElement>("[data-layer]")?.dataset.layer;
    const layer =
      hand || e.button === 1 ? undefined : items.find((l) => l.id === id);
    const [sx, sy] = handle ? handle.split(",").map(Number) : [0, 0];
    const g = { origin, view, sx, sy, key: String(e.timeStamp) };
    if (touches.current.size >= 2) {
      const { mid, distance } = pinch();
      gesture.current = { ...g, origin: mid, distance };
      return;
    }
    if (!hand && e.button === 0) {
      select(layer?.id ?? "");
      if (layer) setTab("Properties");
    }
    gesture.current = { ...g, layer };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || !touches.current.has(e.pointerId)) return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.distance) {
      const { mid, distance } = pinch();
      const next = zoom(g.view, distance / g.distance, point(g.origin));
      setView({
        ...next,
        x: next.x + mid.x - g.origin.x,
        y: next.y + mid.y - g.origin.y,
      });
      return;
    }
    const dx = e.clientX - g.origin.x,
      dy = e.clientY - g.origin.y;
    if (!g.layer) {
      setView({ ...g.view, x: g.view.x + dx, y: g.view.y + dy });
      return;
    }
    const x = dx / g.view.scale,
      y = dy / g.view.scale;
    update(
      g.sx
        ? resize(g.layer, x, y, g.sx, g.sy)
        : { x: Math.round(g.layer.x + x), y: Math.round(g.layer.y + y) },
      g.key,
      g.layer.id,
    );
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    touches.current.delete(e.pointerId);
    gesture.current = null;
  }
  function key(e: React.KeyboardEvent) {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const k = e.key.toLowerCase(),
      cmd = e.metaKey || e.ctrlKey;
    if (k === "escape") {
      root.current?.focus();
      if (preview) setPreview(false);
      else if (popup) pop(null);
      else if (panel && compact) setVisible(false);
      else {
        select("");
        setHand(false);
      }
      return;
    }
    if (preview) return;
    if (cmd && k === "z") travel(e.shiftKey);
    else if (cmd && k === "d") duplicate();
    else if (cmd) return;
    else if (k === "v" || k === "h") setHand(k === "h");
    else if (k === "0") setView(base);
    else if (["+", "=", "-"].includes(k))
      setView(zoom(view, k === "-" ? 0.8 : 1.25));
    else if (k === "delete" || k === "backspace") remove();
    else if (directions[e.key]) {
      const step = e.shiftKey ? 10 : 1;
      const x = directions[e.key].x * step,
        y = directions[e.key].y * step;
      if (hand || !current)
        setView({ ...view, x: view.x + x * 10, y: view.y + y * 10 });
      else if (e.altKey)
        update({
          w: Math.min(2000, Math.max(10, current.w + x)),
          h: Math.min(2000, Math.max(10, current.h + y)),
        });
      else update({ x: current.x + x, y: current.y + y });
    } else return;
    e.preventDefault();
  }
  return (
    <div
      ref={root}
      className={
        "forma-app" +
        (preview ? " forma-preview" : sheet ? " forma-inspecting" : "")
      }
      tabIndex={0}
      onKeyDown={key}
      aria-label="Forma poster editor"
    >
      <div
        className={"forma-stage" + (hand ? " forma-hand" : "")}
        onPointerDown={preview ? undefined : down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onWheel={(e) => {
          if (!preview && !sheet)
            setView(
              zoom(
                view,
                Math.exp(-e.deltaY * 0.002),
                point({ x: e.clientX, y: e.clientY }),
              ),
            );
        }}
        style={{ backgroundPosition: `${camera.x}px ${camera.y}px` }}
      >
        <div
          className="forma-page"
          style={{
            width,
            height,
            left: centre.x + camera.x - width / 2,
            top: centre.y + camera.y - height / 2,
          }}
        >
          {!preview && !sheet && (
            <div className="forma-caption">
              <span>01 &nbsp; Festival poster</span>
              <span>
                {W} × {H}
              </span>
            </div>
          )}
          <div className="forma-sheet">
            {items.map((l) => (
              <Print key={l.id} layer={l} />
            ))}
          </div>
          {current && !preview && !hand && !sheet && (
            <div className="forma-selection" style={bounds(current)}>
              {[
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
              ].map(([x, y]) => (
                <div
                  key={[x, y].join()}
                  data-corner={[x, y].join()}
                  style={{
                    left: x > 0 ? "100%" : 0,
                    top: y > 0 ? "100%" : 0,
                    cursor: x === y ? "nwse-resize" : "nesw-resize",
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {preview ? (
        <button
          className="forma-exit forma-float"
          onClick={() => {
            root.current?.focus();
            setPreview(false);
          }}
        >
          <X />
          Exit preview
        </button>
      ) : (
        <>
          <div className="forma-brand forma-float">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M3 10A8 8 0 018 2H31L24 11H3ZM3 13H23L16 22H3ZM3 24H15L9 31H3Z"
              />
            </svg>
            <strong>Forma</strong>
            <b />
            <button
              onClick={() => pop(popup === "name" ? null : "name")}
              aria-label="Rename project"
            >
              <span>{name}</span>
              <ChevronDown />
            </button>
          </div>
          {popup === "name" && (
            <div className="forma-rename forma-float">
              Project name
              <Field
                name="Project name"
                value={name}
                onChange={(v) => {
                  rename(v);
                  pop(null);
                }}
              />
            </div>
          )}
          <div className="forma-history forma-float">
            <Button
              name="Undo"
              onClick={() => travel()}
              disabled={!studio.canUndo}
            >
              <Undo2 />
            </Button>
            <Button
              name="Redo"
              onClick={() => travel(true)}
              disabled={!studio.canRedo}
            >
              <Redo2 />
            </Button>
          </div>
          <div className="forma-right">
            <button
              className="forma-play forma-float"
              aria-label="Preview"
              onClick={() => {
                pop(null);
                root.current?.focus();
                setPreview(true);
              }}
            >
              <Play />
              <span>Preview</span>
            </button>
            <div className="forma-float">
              <Button
                name="Toggle inspector"
                active={panel}
                onClick={() => {
                  setVisible(!panel);
                  pop(null);
                }}
              >
                {compact ? <SlidersHorizontal /> : <PanelRight />}
              </Button>
            </div>
          </div>
          <div className="forma-tools forma-float">
            <Button
              name="Select (V)"
              active={!hand}
              onClick={() => setHand(false)}
            >
              <MousePointer2 fill="currentColor" />
            </Button>
            <Button name="Hand (H)" active={hand} onClick={() => setHand(true)}>
              <Hand />
            </Button>
            <b />
            <Button name="Add text" onClick={() => insert(true)}>
              <Type />
            </Button>
            <Button name="Add circle" onClick={() => insert(false)}>
              <Circle />
            </Button>
            <b />
            <Button
              name="Show layers"
              active={panel && tab === "Layers"}
              onClick={() => {
                setTab("Layers");
                setVisible(true);
              }}
            >
              <Layers />
            </Button>
          </div>
          {panel && (
            <Inspector
              {...studio}
              tab={tab}
              close={() => {
                root.current?.focus();
                setVisible(false);
              }}
              show={setTab}
              select={(id) => {
                select(id);
                setHand(false);
                setTab("Properties");
                root.current?.focus();
              }}
            />
          )}
          <div className="forma-zoom forma-float">
            <Button
              name="Zoom out"
              disabled={view.scale <= 0.1}
              onClick={() => setView(zoom(view, 0.8))}
            >
              <Minus />
            </Button>
            <button
              aria-label="Actual size"
              title="Actual size"
              onClick={() => setView({ ...base, scale: 1 })}
            >
              {Math.round(view.scale * 100)}%
            </button>
            <Button
              name="Zoom in"
              disabled={view.scale >= 5}
              onClick={() => setView(zoom(view, 1.25))}
            >
              <Plus />
            </Button>
            <b />
            <Button name="Fit poster" onClick={() => setView(base)}>
              <Maximize />
            </Button>
          </div>
          <div className="forma-help forma-float">
            <Button
              name="Keyboard shortcuts"
              onClick={() => pop(popup === "help" ? null : "help")}
              active={popup === "help"}
            >
              <Keyboard />
            </Button>
          </div>
          {popup === "help" && (
            <div className="forma-keys forma-float">
              {shortcuts.map(([action, key]) => (
                <div key={action}>
                  {action}
                  <kbd>{key}</kbd>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
