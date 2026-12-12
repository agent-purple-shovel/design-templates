import { useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  Copy,
  Trash2,
  RotateCw,
  X,
  Type,
  Shapes,
  Flower,
  Circle,
  ChevronRight,
} from "lucide-react";
import { colours, type Layer } from "./artwork";

export function Button({
  name,
  children,
  onClick,
  disabled,
  active,
}: {
  name: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={name}
      aria-label={name}
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Field({
  value,
  name,
  prefix,
  onChange,
  min,
  max,
}: {
  value: string | number;
  name: string;
  prefix?: ReactNode;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
}) {
  const [draft, set] = useState<string | null>(null);
  const numeric = typeof value === "number";
  const hex = name === "Hex colour";
  const invalid =
    draft !== null &&
    (!draft.trim() ||
      (numeric &&
        (!Number.isFinite(Number(draft)) ||
          Number(draft) < min! ||
          Number(draft) > max!)) ||
      (hex && !/^[a-f0-9]{6}$/i.test(draft)));
  return (
    <label className="forma-field">
      {prefix}
      <input
        aria-label={name}
        type={numeric ? "number" : "text"}
        min={min}
        max={max}
        maxLength={hex ? 6 : 40}
        value={draft ?? value}
        aria-invalid={invalid}
        onChange={(e) => set(e.target.value)}
        onBlur={() => {
          if (draft !== null && !invalid) onChange(draft.trim());
          set(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget
              .closest<HTMLElement>(".forma-app")
              ?.focus({ preventScroll: true });
          }
          if (e.key === "Escape") {
            e.stopPropagation();
            set(null);
          }
        }}
      />
      {invalid && (
        <span role="alert">
          {numeric
            ? `Enter ${min} to ${max}`
            : hex
              ? "Use six hex digits"
              : "Enter some text"}
        </span>
      )}
    </label>
  );
}
export type Panel = "Properties" | "Layers";
type Props = {
  items: Layer[];
  current?: Layer;
  tab: Panel;
  show: (tab: Panel) => void;
  close: () => void;
  select: (id: string) => void;
  update: (patch: Partial<Layer>, group?: string) => void;
  reorder: (to: number) => void;
  duplicate: () => void;
  remove: () => void;
};
export function Inspector({
  items,
  current: l,
  tab,
  show,
  close,
  select,
  update,
  reorder,
  duplicate,
  remove,
}: Props) {
  const index = l ? items.indexOf(l) : -1;
  const last = items.length - 1;
  const number = (
    key: "x" | "y" | "w" | "h" | "angle" | "opacity",
    name: string,
    prefix: ReactNode,
    min = -2000,
    max = 2000,
  ) =>
    l && (
      <Field
        name={name}
        prefix={prefix}
        value={l[key]}
        min={min}
        max={max}
        onChange={(v) => update({ [key]: Math.round(Number(v)) })}
      />
    );
  return (
    <aside className="forma-panel forma-float" aria-label="Inspector">
      <div className="forma-tabs">
        {(["Properties", "Layers"] as const).map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => show(t)}>
            {t}
          </button>
        ))}
        <Button name="Close inspector" onClick={close}>
          <X />
        </Button>
      </div>
      {tab === "Layers" ? (
        <div className="forma-stack">
          {items.length === 0 && <p>No layers. Add text or a circle.</p>}
          {items
            .slice()
            .reverse()
            .map((item) => (
              <button
                key={item.id}
                aria-pressed={item === l}
                onClick={() => select(item.id)}
              >
                <span style={{ background: item.colour }} />
                {item.text ?? item.name}
                <ChevronRight />
              </button>
            ))}
        </div>
      ) : l ? (
        <div key={l.id}>
          <section>
            <h3>
              {l.kind === "bloom" ? (
                <Flower />
              ) : l.text ? (
                <Type />
              ) : l.kind === "disc" ? (
                <Circle />
              ) : (
                <Shapes />
              )}
              {l.name}
            </h3>
            {l.text && (
              <Field
                name="Edit text"
                value={l.text}
                onChange={(text) => update({ text })}
              />
            )}
            <div className="forma-grid">
              {number("x", "X position", "X")}
              {number("y", "Y position", "Y")}
              {number("w", "Width", "W", 10)}
              {number("h", "Height", "H", 10)}
              {number("angle", "Rotation", <RotateCw />, -360, 360)}
              {number("opacity", "Opacity", "%", 0, 100)}
            </div>
          </section>
          <section>
            <h3>Fill</h3>
            <div className="forma-fill">
              <Field
                name="Hex colour"
                value={l.colour.slice(1)}
                prefix={
                  <>
                    <i style={{ background: l.colour }} />#
                  </>
                }
                onChange={(s) => update({ colour: "#" + s.toUpperCase() })}
              />
            </div>
            <div className="forma-palette">
              {colours.map((c, i) => (
                <button
                  key={c}
                  aria-label={
                    [
                      "Black",
                      "Cream",
                      "Orange",
                      "Yellow",
                      "Lime",
                      "Blue",
                      "Pink",
                    ][i]
                  }
                  aria-pressed={l.colour === c}
                  onClick={() => update({ colour: c })}
                >
                  <span style={{ background: c }} />
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3>Arrange</h3>
            <div className="forma-row">
              <Button
                name="Send to back"
                onClick={() => reorder(0)}
                disabled={index === 0}
              >
                <ArrowDownToLine />
              </Button>
              <Button
                name="Move down"
                onClick={() => reorder(index - 1)}
                disabled={index === 0}
              >
                <ChevronDown />
              </Button>
              <Button
                name="Move up"
                onClick={() => reorder(index + 1)}
                disabled={index === last}
              >
                <ChevronUp />
              </Button>
              <Button
                name="Bring to front"
                onClick={() => reorder(last)}
                disabled={index === last}
              >
                <ArrowUpToLine />
              </Button>
            </div>
          </section>
          <div className="forma-actions">
            <button onClick={duplicate}>
              <Copy />
              Duplicate
            </button>
            <Button name="Delete layer" onClick={remove}>
              <Trash2 />
            </Button>
          </div>
        </div>
      ) : (
        <p>Select artwork or choose a layer to edit it.</p>
      )}
    </aside>
  );
}
