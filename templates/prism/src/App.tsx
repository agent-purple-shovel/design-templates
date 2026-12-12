import React, { useState } from "react";
import {
  Undo2,
  Redo2,
  Table2,
  ChevronRight,
  ChevronDown,
  ChartArea,
  ChartColumn,
  ChartLine,
  SlidersHorizontal,
  PanelsTopLeft,
  Palette,
  MousePointer2,
  PanelLeft,
  RotateCcw,
  X,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import Chart, { Spark } from "./Chart";
import { Fields, FieldIcon, Choice, Panel, Filter, Data } from "./Controls";
import {
  initial,
  assign,
  explore,
  format,
  dimensions,
  measures,
  type Slot,
  type Field,
  type View,
  type Result,
} from "./model";
import "./prism.css";

function Logo() {
  return (
    <div className="prism-logo">
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        <path fill="#693ff7" d="M1 31 16 4Q18 1 20 4L35 31H26L18 17 10 31Z" />
        <path fill="#238aff" d="M1 31 12 12 17 20 10 31Z" />
        <path fill="#19d7b8" d="M1 31 6 22 11 31Z" />
        <path fill="#ff5380" d="M20 4 35 31 23 25 16 12Z" />
        <path fill="#ffad2e" d="M29 20 35 31 23 25Z" />
        <path fill="#6132dc" d="M14 31 19 22 24 31Z" />
      </svg>
      Prism
    </div>
  );
}

function Breakdown({ view, result }: { view: View; result: Result }) {
  const [sort, setSort] = useState(-1);
  const list = [...result.series];
  list.sort((a, b) => sort * (a.value - b.value));
  return (
    <section className="prism-summary">
      <div className="prism-row">
        <h2>Breakdown</h2>
        <span>{result.rows.length} records</span>
      </div>
      <div className="prism-scroll">
        <table>
          <thead>
            <tr>
              <th>{view.colour === "None" ? "Series" : view.colour}</th>
              <th>Trend</th>
              <th>
                <button onClick={() => setSort(sort === -1 ? 1 : -1)}>
                  {view.y}
                  {sort === 1 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                </button>
              </th>
              {view.aggregate === "Sum" && <th>Share</th>}
              <th>Records</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.name}>
                <td>
                  <i className="prism-dot" style={{ background: s.fill }} />
                  {s.name}
                </td>
                <td>
                  <Spark values={s.points} fill={s.fill} />
                </td>
                <td>{format(view.y, s.value)}</td>
                {view.aggregate === "Sum" && (
                  <td>
                    <div className="prism-share">
                      <span>
                        <i
                          style={{
                            background: s.fill,
                            width: (100 * s.value) / result.total + "%",
                          }}
                        />
                      </span>
                      {((100 * s.value) / result.total).toFixed(1)}%
                    </div>
                  </td>
                )}
                <td>{s.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
const slots: Slot[] = ["X axis", "Y axis", "Colour"];
const charts = { Area: ChartArea, Bar: ChartColumn, Line: ChartLine };
export default function App() {
  const [history, setHistory] = useState<View[]>([initial]);
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState<
    "Filters" | "Online sales · 2025" | "Fields" | null
  >(null);
  const [drag, setDrag] = useState<Field | null>(null);
  const [picked, setPicked] = useState<Field | null>(null);
  const [notice, setNotice] = useState("");
  const view = history[index];
  const result = explore(view);
  const count = Object.keys(view.filters).length;
  function move(i: number) {
    setIndex(i);
    setNotice("");
  }
  function change(next: View | string) {
    setPanel(null);
    setPicked(null);
    setDrag(null);
    if (typeof next === "string") {
      setNotice(next);
      return;
    }
    if (next.chart === "Area" && next.aggregate !== "Sum") {
      next = { ...next, chart: "Line" };
      setNotice(
        "Switched to Line. Stacked areas require Sum to combine values.",
      );
    } else setNotice("");
    if (JSON.stringify(view) === JSON.stringify(next)) return;
    setHistory([...history.slice(0, index + 1), next]);
    setIndex(index + 1);
  }
  function place(f: Field) {
    setPanel(null);
    setPicked(f);
  }
  function shelf(slot: Slot) {
    const field =
      slot === "X axis" ? view.x : slot === "Y axis" ? view.y : view.colour;
    const options =
      slot === "X axis"
        ? dimensions
        : slot === "Y axis"
          ? measures
          : ["None", ...dimensions.slice(1)];
    return (
      <div
        className="prism-slot"
        key={slot}
        data-slot={slot}
        data-drag={!!drag}
        onDragOver={(e) => {
          if (drag) e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (drag) change(assign(view, slot, drag));
        }}
      >
        <span>
          {slot === "Colour" && <Palette size={15} />}
          {slot}
        </span>
        <div className="prism-chip">
          {slot === "Y axis" && (
            <Choice
              label={"Aggregation: " + view.aggregate}
              items={["Sum", "Average", "Maximum"]}
              value={view.aggregate}
              choose={(a) =>
                change({ ...view, aggregate: a as View["aggregate"] })
              }
            >
              {view.aggregate}
              <ChevronDown size={13} />
            </Choice>
          )}
          <Choice
            label={slot + ": " + field}
            items={options}
            value={field}
            choose={(f) =>
              change(
                f === "None"
                  ? { ...view, colour: "None" }
                  : assign(view, slot, f as Field),
              )
            }
          >
            {slot !== "Y axis" && field !== "None" && (
              <FieldIcon field={field} />
            )}
            {field}
            <ChevronDown size={14} />
          </Choice>
        </div>
      </div>
    );
  }
  return (
    <div className="prism-app">
      <header className="prism-header">
        <Logo />
        <div className="prism-crumb">
          <PanelsTopLeft size={16} />
          Explorations
          <ChevronRight size={15} />
        </div>
        <h1>Acquisition analysis</h1>
        <div className="prism-actions">
          <button
            aria-label="Undo"
            title="Undo"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            <Undo2 size={18} />
          </button>
          <button
            aria-label="Redo"
            title="Redo"
            disabled={index === history.length - 1}
            onClick={() => move(index + 1)}
          >
            <Redo2 size={18} />
          </button>
          <button
            aria-label="Reset view"
            title="Reset view"
            disabled={JSON.stringify(view) === JSON.stringify(initial)}
            onClick={() => change(initial)}
          >
            <RotateCcw size={16} />
          </button>
          <button
            className="prism-btn prism-primary"
            disabled={!result.rows.length}
            aria-label="View data"
            onClick={() => setPanel("Online sales · 2025")}
          >
            <Table2 size={16} />
            <span>View data</span>
          </button>
        </div>
      </header>
      <div className="prism-layout">
        <aside className="prism-fields">
          <h2>Data fields</h2>
          <Fields place={place} drag={setDrag} />
          <p>
            <MousePointer2 size={16} />
            Drag a field onto an axis or click to choose its role.
          </p>
        </aside>
        <main className="prism-work">
          <div className="prism-toolbar">
            <button
              className="prism-btn prism-mobile"
              onClick={() => setPanel("Fields")}
            >
              <PanelLeft size={16} />
              Fields
            </button>
            <div className="prism-types">
              {(Object.keys(charts) as View["chart"][]).map((type) => {
                const Icon = charts[type];
                return (
                  <button
                    key={type}
                    aria-label={type + " chart"}
                    title={type + " chart"}
                    aria-pressed={type === view.chart}
                    onClick={() => change({ ...view, chart: type })}
                  >
                    <Icon size={17} />
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
            <button className="prism-btn" onClick={() => setPanel("Filters")}>
              <SlidersHorizontal size={16} />
              Filters{count > 0 && <b>{count}</b>}
            </button>
          </div>
          <div className="prism-shelves">{slots.map(shelf)}</div>
          {count > 0 && (
            <div className="prism-applied">
              {dimensions.map((key) => {
                const chosen = view.filters[key];
                if (!chosen) return null;
                return (
                  <button
                    key={key}
                    aria-label={"Remove " + key + " filter"}
                    onClick={() => {
                      const filters = { ...view.filters };
                      delete filters[key];
                      change({ ...view, filters });
                    }}
                  >
                    {key} · {chosen.join(", ") || "None"} <X size={14} />
                  </button>
                );
              })}
            </div>
          )}
          {notice && (
            <div role="alert" className="prism-note">
              {notice}
              <button aria-label="Dismiss" onClick={() => setNotice("")}>
                <X size={18} />
              </button>
            </div>
          )}
          {!result.rows.length ? (
            <div className="prism-empty">
              <h2>No matching records</h2>Include a value for each dimension to
              see your chart.
              <button
                className="prism-btn"
                onClick={() => change({ ...view, filters: {} })}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <section className="prism-visual">
                <div className="prism-overview">
                  <div>
                    <span>
                      {view.aggregate === "Sum" ? "Total" : view.aggregate}{" "}
                      {view.y.toLowerCase()}
                    </span>
                    <strong>{format(view.y, result.total)}</strong>
                  </div>
                  <div className="prism-legend">
                    {result.series.map((s) => (
                      <span key={s.name}>
                        <i
                          className="prism-dot"
                          style={{ background: s.fill }}
                        />
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
                {result.labels.length === 1 && view.chart !== "Bar" && (
                  <p>Showing bars for one X value.</p>
                )}
                <Chart key={JSON.stringify(view)} view={view} result={result} />
              </section>
              <Breakdown result={result} view={view} />
            </>
          )}
        </main>
      </div>
      {panel && (
        <Panel title={panel} close={() => setPanel(null)}>
          {panel === "Filters" ? (
            <Filter view={view} apply={change} />
          ) : panel === "Fields" ? (
            <Fields place={place} drag={setDrag} />
          ) : (
            <Data rows={result.rows} />
          )}
        </Panel>
      )}
      {picked && (
        <Panel title={"Place " + picked} close={() => setPicked(null)}>
          {slots.map((slot) => (
            <button
              key={slot}
              className="prism-btn"
              onClick={() => change(assign(view, slot, picked))}
            >
              {slot}
            </button>
          ))}
        </Panel>
      )}
    </div>
  );
}
