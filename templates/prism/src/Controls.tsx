import React, { useLayoutEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  GripVertical,
  Hash,
  Search,
  Type,
  X,
  Database,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  dimensions,
  isDimension,
  measures,
  values,
  fields,
  format,
  records,
  type Field,
  type View,
  type Row,
} from "./model";

export function FieldIcon({ field }: { field: Field }) {
  const Icon =
    field === "Month" ? CalendarDays : isDimension(field) ? Type : Hash;
  return (
    <Icon
      size={16}
      className={Icon === Hash ? "prism-number" : "prism-dimension"}
    />
  );
}

export function Choice({
  label,
  children,
  items,
  value,
  choose,
}: {
  label: string;
  children: React.ReactNode;
  items: readonly string[];
  value?: string;
  choose: (item: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function focus(index: number) {
    box.current?.querySelectorAll("button")[index + 1]?.focus();
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  useLayoutEffect(() => {
    if (open) focus(Math.max(0, items.indexOf(value ?? "")));
  }, [open]);
  return (
    <div
      ref={box}
      className="prism-choice"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!open) {
            setOpen(true);
            return;
          }
          const index =
            Array.from(box.current!.querySelectorAll("button")).indexOf(
              e.target as HTMLButtonElement,
            ) - 1;
          focus(
            (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
              items.length,
          );
        }
      }}
    >
      <button
        ref={trigger}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onMouseDown={(e) => {
          if (open) e.preventDefault();
        }}
      >
        {children}
      </button>
      {open && (
        <div
          className="prism-menu"
          role="group"
          aria-label={label + " options"}
        >
          {items.map((item) => (
            <button
              key={item}
              onClick={() => {
                close();
                choose(item);
              }}
              aria-pressed={item === value}
            >
              {item}
              {item === value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Fields({
  place,
  drag,
}: {
  place: (f: Field) => void;
  drag: (f: Field | null) => void;
}) {
  const [query, setQuery] = useState("");
  const matches = (field: Field) =>
    field.toLowerCase().includes(query.toLowerCase().trim());
  return (
    <>
      <div className="prism-source">
        <span>
          <Database size={20} />
        </span>
        <div>
          Online sales<small>{records.length} records · 2025</small>
        </div>
      </div>
      <label className="prism-search">
        <Search size={16} />
        <input
          type="search"
          aria-label="Search fields"
          placeholder="Search fields"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {[dimensions, measures].map(
        (group) =>
          group.some(matches) && (
            <div className="prism-group" key={group[0]}>
              <h3>{group === dimensions ? "Dimensions" : "Measures"}</h3>
              {group.filter(matches).map((field) => (
                <button
                  key={field}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", field);
                    drag(field);
                  }}
                  onDragEnd={() => drag(null)}
                  onClick={() => place(field)}
                >
                  <GripVertical size={15} />
                  <FieldIcon field={field} />
                  {field}
                </button>
              ))}
            </div>
          ),
      )}
      {!fields.some(matches) && (
        <button className="prism-btn" onClick={() => setQuery("")}>
          No fields · Clear search
        </button>
      )}
    </>
  );
}

export function Panel({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className="prism-panel"
      onCancel={close}
    >
      <div className="prism-row">
        <h2>{title}</h2>
        <button className="prism-btn" aria-label="Close" onClick={close}>
          <X size={17} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Filter({
  view,
  apply,
}: {
  view: View;
  apply: (v: View) => void;
}) {
  const [filters, setFilters] = useState(view.filters);
  return (
    <>
      {dimensions.map((key) => (
        <fieldset key={key}>
          <legend>{key}</legend>
          {values[key].map((item) => {
            const list = filters[key] ?? values[key];
            const checked = list.includes(item);
            return (
              <button
                key={item}
                aria-pressed={checked}
                onClick={() => {
                  const selection = checked
                    ? list.filter((s) => s !== item)
                    : [...list, item];
                  const next = { ...filters };
                  if (selection.length === values[key].length) delete next[key];
                  else next[key] = selection;
                  setFilters(next);
                }}
              >
                <Check
                  size={14}
                  style={{ visibility: checked ? "visible" : "hidden" }}
                />
                {item}
              </button>
            );
          })}
        </fieldset>
      ))}
      <div className="prism-row">
        <button className="prism-btn" onClick={() => setFilters({})}>
          Select all
        </button>
        <button
          className="prism-btn prism-primary"
          onClick={() => apply({ ...view, filters })}
        >
          Apply filters
        </button>
      </div>
    </>
  );
}

export function Data({ rows }: { rows: Row[] }) {
  const [page, setPage] = useState(0);
  const start = page * 10;
  return (
    <>
      <div className="prism-scroll">
        <table>
          <thead>
            <tr>
              {fields.map((f) => (
                <th key={f}>{f}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(start, start + 10).map((row, i) => (
              <tr key={i}>
                {fields.map((f) => (
                  <td key={f}>
                    {typeof row[f] === "number"
                      ? format(f as (typeof measures)[number], row[f])
                      : row[f]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="prism-row">
        <button
          className="prism-btn"
          aria-label="Previous page"
          disabled={!page}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        {start + 1}–{Math.min(start + 10, rows.length)} of {rows.length} records
        <button
          className="prism-btn"
          aria-label="Next page"
          disabled={start + 10 >= rows.length}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </>
  );
}
