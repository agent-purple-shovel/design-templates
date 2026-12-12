import React, { useState, useRef } from "react";
import {
  Undo2,
  Redo2,
  Eye,
  ChevronRight,
  ChevronDown,
  RotateCw,
  Trash2,
  Check,
  Copy,
  Ruler,
  Pencil,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import {
  opening,
  place,
  items,
  floors,
  colours,
  fits,
  width,
  height,
  type Plan,
  type Piece,
} from "./model";
import { Room, Light } from "./Room";
import Catalogue from "./Catalogue";
import Furniture from "./Furniture";
import "./dwell.css";

const directions = [
  { key: "ArrowLeft", dx: -5, dy: 0, Icon: ArrowLeft },
  { key: "ArrowUp", dx: 0, dy: -5, Icon: ArrowUp },
  { key: "ArrowDown", dx: 0, dy: 5, Icon: ArrowDown },
  { key: "ArrowRight", dx: 5, dy: 0, Icon: ArrowRight },
];
type Frame = { plan: Plan; selected: number };
type Drag = {
  start: Piece;
  x: number;
  y: number;
  pointer: number;
  scale: number;
};
export default function App() {
  const [plan, setPlan] = useState(opening);
  const [selected, select] = useState(10);
  const [past, setPast] = useState<Frame[]>([]);
  const [future, setFuture] = useState<Frame[]>([]);
  const [preview, setPreview] = useState(false);
  const [dimensions, measure] = useState(true);
  const [moving, showMoves] = useState(false);
  const [message, report] = useState("");
  const [draft, setDraft] = useState<Piece | null>(null);
  const drag = useRef<Drag | null>(null);
  const next = useRef(11);
  const canvas = useRef<HTMLDivElement>(null);
  const piece = plan.pieces.find((p) => p.id === selected);
  const item = piece && items[piece.kind];
  const frame = { plan, selected };
  function choose(id: number) {
    select(id);
    report("");
    showMoves(false);
  }
  function change(nextPlan: Plan, id = selected) {
    setPast([...past.slice(-49), frame]);
    setFuture([]);
    setPlan(nextPlan);
    select(id);
    report("");
  }
  function travel(redo: boolean) {
    const from = redo ? future : past;
    const step = from.at(-1);
    if (!step) return;
    if (redo) {
      setFuture(from.slice(0, -1));
      setPast([...past, frame]);
    } else {
      setPast(past.slice(0, -1));
      setFuture([...future, frame]);
    }
    setPlan(step.plan);
    choose(step.selected);
  }
  function edit(updated: Piece) {
    if (!fits(updated)) {
      report("Outside the room. Try moving closer to the centre.");
      return;
    }
    change(
      {
        ...plan,
        pieces: plan.pieces.map((p) => (p.id === updated.id ? updated : p)),
      },
      updated.id,
    );
  }
  function add(kind: number, finish?: string) {
    if (plan.pieces.length >= 32) {
      report("Room full. Remove a piece before adding another.");
      canvas.current?.scrollIntoView?.({ block: "nearest" });
      return;
    }
    const added = place(next.current++, kind, plan.pieces);
    if (finish) added.finish = finish;
    const pieces = [...plan.pieces, added];
    change({ ...plan, pieces }, added.id);
    showMoves(false);
    canvas.current?.scrollIntoView?.({ block: "nearest" });
  }
  function position(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    return {
      ...d.start,
      x: d.start.x + Math.round((e.clientX - d.x) * d.scale),
      y: d.start.y + Math.round((e.clientY - d.y) * d.scale),
    };
  }
  function cancel() {
    drag.current = null;
    setDraft(null);
  }
  return (
    <div className="dwell-app">
      <div
        className={"dwell-workspace" + (preview ? " dwell-preview" : "")}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            cancel();
            setPreview(false);
            showMoves(false);
            report("");
          }
        }}
      >
        <header className="dwell-header">
          <div className="dwell-logo">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
            >
              <path d="M3 30V16a13 13 0 0126 0v14M9 30V16a7 7 0 0114 0v14M15 30V16h2v14" />
            </svg>
            Dwell
          </div>
          <div className="dwell-project">
            Fitzroy House <ChevronRight size={15} /> <span>Ground floor</span>
          </div>
          <div className="dwell-actions">
            {!preview && (
              <>
                <button
                  disabled={!past.length}
                  aria-label="Undo"
                  title="Undo"
                  onClick={() => travel(false)}
                >
                  <Undo2 />
                </button>
                <button
                  disabled={!future.length}
                  aria-label="Redo"
                  title="Redo"
                  onClick={() => travel(true)}
                >
                  <Redo2 />
                </button>
              </>
            )}
            <button
              className="dwell-primary"
              onClick={() => {
                setPreview(!preview);
                cancel();
                report("");
              }}
            >
              {preview ? (
                <>
                  <Pencil />
                  Edit plan
                </>
              ) : (
                <>
                  <Eye />
                  Preview
                </>
              )}
            </button>
          </div>
        </header>
        <main ref={canvas} className="dwell-main">
          <div className="dwell-heading">
            <div>
              <h1>Living room</h1>
              <p>
                28.16 m² <span>·</span> {plan.pieces.length}{" "}
                {plan.pieces.length === 1 ? "piece" : "pieces"}
              </p>
            </div>
            <div className="dwell-tools">
              {!preview && (
                <label className="dwell-picker">
                  <span className={"dwell-sample dwell-floor-" + plan.floor} />
                  <select
                    aria-label="Floor finish"
                    value={plan.floor}
                    onChange={(e) =>
                      change({ ...plan, floor: Number(e.target.value) })
                    }
                  >
                    {floors.map((name, i) => (
                      <option key={name} value={i}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </label>
              )}
              <button
                aria-label="Dimensions"
                title="Dimensions"
                aria-pressed={dimensions}
                onClick={() => measure(!dimensions)}
              >
                <Ruler />
                <span>Dimensions</span>
              </button>
            </div>
          </div>
          <div className="dwell-stage">
            <div
              className="dwell-plan"
              onClick={(e) => {
                if (e.target === e.currentTarget) choose(-1);
              }}
            >
              <Room floor={plan.floor} dimensions={dimensions} />
              {plan.pieces.map((original) => {
                const p = draft?.id === original.id ? draft : original;
                const product = items[p.kind];
                const active = !preview && selected === p.id;
                return (
                  <button
                    key={p.id}
                    className={
                      "dwell-piece" +
                      (p.kind === 7 ? " dwell-rug" : "") +
                      (active ? " dwell-active" : "") +
                      (!fits(p) ? " dwell-invalid" : "")
                    }
                    style={{
                      width: pct(product.w, width),
                      height: pct(product.h, height),
                      left: pct(p.x, width),
                      top: pct(p.y, height),
                      transform: `translate(-50%,-50%) rotate(${p.angle}deg)`,
                    }}
                    aria-label={product.name}
                    aria-pressed={active}
                    disabled={preview}
                    onPointerDown={(e) => {
                      if (e.button !== 0 || !e.isPrimary || drag.current)
                        return;
                      choose(p.id);
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drag.current = {
                        start: p,
                        x: e.clientX,
                        y: e.clientY,
                        pointer: e.pointerId,
                        scale:
                          width /
                          e.currentTarget.parentElement!.getBoundingClientRect()
                            .width,
                      };
                    }}
                    onPointerMove={(e) => {
                      const moved = position(e);
                      if (moved) setDraft(moved);
                    }}
                    onPointerCancel={cancel}
                    onLostPointerCapture={cancel}
                    onPointerUp={(e) => {
                      const moved = position(e);
                      if (!moved) return;
                      cancel();
                      if (moved.x !== original.x || moved.y !== original.y)
                        edit(moved);
                    }}
                    onClick={(e) => {
                      if (e.detail === 0) choose(p.id);
                    }}
                    onFocus={(e) => {
                      if (
                        !drag.current &&
                        e.currentTarget.matches(":focus-visible")
                      )
                        choose(p.id);
                    }}
                    onKeyDown={(e) => {
                      const dir = directions.find((d) => d.key === e.key);
                      if (!dir) return;
                      e.preventDefault();
                      edit({ ...p, x: p.x + dir.dx, y: p.y + dir.dy });
                    }}
                  >
                    <Furniture kind={p.kind} finish={p.finish} />
                    {active && (
                      <span className="dwell-outline">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </button>
                );
              })}
              <Light />
            </div>
          </div>
          {!preview && (
            <div
              className={moving ? "dwell-bottom dwell-moving" : "dwell-bottom"}
            >
              <div role="status" className="dwell-status">
                {draft && !fits(draft)
                  ? "Outside the room. Release to return."
                  : message}
              </div>
              {piece && item ? (
                <div className="dwell-inspector">
                  <div className="dwell-description">
                    <div className="dwell-thumb">
                      <Furniture
                        front
                        kind={piece.kind}
                        finish={piece.finish}
                      />
                    </div>
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        {item.w} × {item.h} cm · {piece.angle}°
                      </p>
                    </div>
                  </div>
                  <div className="dwell-swatches">
                    {item.finishes.map((f) => (
                      <button
                        key={f}
                        aria-label={f + " finish"}
                        title={f}
                        aria-pressed={piece.finish === f}
                        onClick={() => edit({ ...piece, finish: f })}
                      >
                        <span style={{ backgroundColor: colours[f] }}>
                          {piece.finish === f && (
                            <Check
                              size={14}
                              color={
                                ["Linen", "Chalk", "Sand", "Oak"].includes(f)
                                  ? "#392d23"
                                  : "white"
                              }
                            />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="dwell-commands">
                    <button
                      aria-label="Move"
                      title="Move"
                      aria-pressed={moving}
                      onClick={() => showMoves(!moving)}
                    >
                      <Move />
                    </button>
                    <button
                      aria-label="Rotate"
                      title="Rotate 15°"
                      onClick={() =>
                        edit({ ...piece, angle: (piece.angle + 15) % 360 })
                      }
                    >
                      <RotateCw />
                    </button>
                    <button
                      aria-label="Duplicate"
                      title="Duplicate"
                      onClick={() => add(piece.kind, piece.finish)}
                    >
                      <Copy />
                    </button>
                    <button
                      aria-label="Remove"
                      title="Remove"
                      onClick={() => {
                        showMoves(false);
                        change(
                          {
                            ...plan,
                            pieces: plan.pieces.filter(
                              (p) => p.id !== selected,
                            ),
                          },
                          -1,
                        );
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                  {moving && (
                    <div className="dwell-nudge">
                      Move 5 cm
                      {directions.map(({ key, dx, dy, Icon }) => (
                        <button
                          key={key}
                          aria-label={"Move " + key.slice(5).toLowerCase()}
                          onClick={() =>
                            edit({ ...piece, x: piece.x + dx, y: piece.y + dy })
                          }
                        >
                          <Icon />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="dwell-hint">
                  {plan.pieces.length
                    ? "Select a piece to edit its finish or position."
                    : "Choose furniture to start arranging your room."}
                </p>
              )}
            </div>
          )}
        </main>
        {!preview && <Catalogue add={add} />}
      </div>
    </div>
  );
}
function pct(value: number, total: number) {
  return (value / total) * 100 + "%";
}
