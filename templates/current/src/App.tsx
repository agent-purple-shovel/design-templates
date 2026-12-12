import React, { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  GitCompareArrows,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  forecast,
  initialPlan,
  limit,
  money,
  scenarios,
  signed,
  start,
  withTarget,
  type Plan,
} from "./model";
import Plot from "./Plot";
import Ledger from "./Ledger";
import "./current.css";

function Chooser({
  label,
  options,
  value,
  onChange,
  icon,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (value: number) => void;
  icon?: React.ReactNode;
}) {
  return (
    <label className="current-choice">
      {icon}
      {options[value]}
      <ChevronDown size={15} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {options.map(
          (option, i) =>
            option && (
              <option key={option} value={i}>
                {option}
              </option>
            ),
        )}
      </select>
    </label>
  );
}
function Editor({
  index,
  scenario,
  plan,
  close,
  save,
}: {
  index: number;
  scenario: number;
  plan: Plan;
  close: () => void;
  save: (p: Plan) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector("input")?.focus();
    return () => node.close();
  }, []);
  const row = forecast(plan)[index];
  const base = row ? row.balance - row.adjustment : 0;
  const fields = row
    ? [
        {
          label: "Closing balance (AUD)",
          name: "target",
          value: row.balance,
          min: base - limit,
          max: base + limit,
        },
      ]
    : [
        {
          label: "Monthly retainers (AUD)",
          name: "retainers",
          value: plan.retainers,
          min: 0,
          max: 250000,
        },
        {
          label: "Project fees secured (%)",
          name: "pipeline",
          value: plan.pipeline,
          min: 0,
          max: 100,
        },
        {
          label: "Monthly payroll (AUD)",
          name: "payroll",
          value: plan.payroll,
          min: 0,
          max: 250000,
        },
      ];
  return (
    <dialog
      ref={dialog}
      className="current-dialog"
      aria-label={row ? "Edit closing balance" : "Edit assumptions"}
      onCancel={close}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          for (const field of fields) {
            const raw = String(values.get(field.name));
            if (
              !/^-?\d+$/.test(raw) ||
              Number(raw) < field.min ||
              Number(raw) > field.max
            ) {
              setError(
                field.label +
                  " must be a whole number between " +
                  field.min.toLocaleString("en-AU") +
                  " and " +
                  field.max.toLocaleString("en-AU") +
                  ".",
              );
              return;
            }
          }
          save(
            row
              ? withTarget(plan, index, Number(values.get("target")))
              : {
                  ...plan,
                  retainers: Number(values.get("retainers")),
                  pipeline: Number(values.get("pipeline")),
                  payroll: Number(values.get("payroll")),
                },
          );
        }}
      >
        <div className="current-modal-head">
          <h2>
            {row ? row.month + " 2026" : "Assumptions"} · {scenarios[scenario]}
          </h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <p>
          {row
            ? "Changes add one-off receipts or spending to the modelled balance of " +
              money(base) +
              ". The difference carries into later months."
            : "These values apply from January to June 2026. The percentage applies to each month’s potential project fees. One-off adjustments stay in place."}
        </p>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            <input
              name={f.name}
              type="number"
              min={f.min}
              max={f.max}
              defaultValue={f.value}
              onInput={() => setError("")}
            />
          </label>
        ))}
        {error && (
          <p className="current-error" role="alert">
            {error}
          </p>
        )}
        <div className="current-actions">
          {row && row.adjustment !== 0 && (
            <button
              type="button"
              onClick={() => save(withTarget(plan, index, base))}
            >
              Clear adjustment
            </button>
          )}
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="current-primary">Apply</button>
        </div>
      </form>
    </dialog>
  );
}
export default function App() {
  const [plans, setPlans] = useState(() =>
    scenarios.map((_, i) => initialPlan(i)),
  );
  const [scenario, setScenario] = useState(0);
  const [compare, setCompare] = useState(-1);
  const [period, setPeriod] = useState(0);
  const [editor, setEditor] = useState<number | null>(null);
  const plan = plans[scenario];
  const rows = forecast(plan);
  const other = compare >= 0 ? forecast(plans[compare]) : [];
  const last = rows[rows.length - 1].balance;
  const actual = rows[start - 1].balance;
  const growth = last - actual;
  const changed =
    JSON.stringify(plan) !== JSON.stringify(initialPlan(scenario));
  function update(next: Plan) {
    setPlans(plans.map((p, i) => (i === scenario ? next : p)));
  }
  return (
    <main className="current-app">
      <header className="current-header">
        <div className="current-wrap">
          <div className="current-logo">
            <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38">
              {[0, 9, 18].map((d) => (
                <path
                  key={d}
                  transform={"translate(0 " + d + ")"}
                  fill="currentColor"
                  d="M2 10C10 -4 22 16 38 1L35 9C19 22 12 4 2 17Z"
                />
              ))}
            </svg>
            Current
          </div>
          <span className="current-company">Forma Studio</span>
          <div className="current-period">
            <Chooser
              label="Forecast period"
              icon={<CalendarDays size={17} />}
              options={["FY 2025–26", "Jan–Jun 2026"]}
              value={period}
              onChange={setPeriod}
            />
          </div>
          <span className="current-avatar">FS</span>
        </div>
      </header>
      <div className="current-wrap current-content">
        <section className="current-summary">
          <div>
            <h1>
              Projected cash balance <span>· June 2026</span>
            </h1>
            <div
              className="current-amount"
              data-long={money(last).length > 9}
              aria-live="polite"
            >
              {money(last)}
            </div>
            <div className="current-growth" data-loss={growth < 0}>
              {growth < 0 ? (
                <ArrowDownRight size={19} />
              ) : (
                <ArrowUpRight size={19} />
              )}
              {signed(growth)} ({((100 * growth) / actual).toFixed(1)}%){" "}
              <span>vs Dec 2025</span>
            </div>
          </div>
          <div className="current-tools">
            <Chooser
              label="Scenario"
              icon={<Layers size={17} />}
              value={scenario}
              options={scenarios}
              onChange={(i) => {
                if (compare === i) setCompare(scenario);
                setScenario(i);
              }}
            />
            <button
              aria-pressed={compare >= 0}
              onClick={() =>
                setCompare(
                  compare >= 0 ? -1 : (scenario + 1) % scenarios.length,
                )
              }
            >
              <GitCompareArrows size={18} />
              Compare
            </button>
            <button className="current-primary" onClick={() => setEditor(-1)}>
              <SlidersHorizontal size={16} />
              Assumptions
            </button>
            {(changed || compare >= 0) && (
              <div className="current-options">
                {changed && (
                  <button onClick={() => update(initialPlan(scenario))}>
                    <RotateCcw size={15} />
                    Reset scenario
                  </button>
                )}
                {compare >= 0 && (
                  <>
                    <span>vs</span>
                    <Chooser
                      label="Compare with"
                      options={scenarios.map((name, i) =>
                        i === scenario ? "" : name,
                      )}
                      value={compare}
                      onChange={setCompare}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </section>
        <Plot
          rows={rows}
          other={other}
          comparison={scenarios[compare]}
          short={period === 1}
          onEdit={setEditor}
          onTarget={(i, target) => update(withTarget(plan, i, target))}
        />
        <Ledger
          rows={rows}
          other={other}
          comparison={scenarios[compare]}
          onEdit={setEditor}
        />
      </div>
      {editor !== null && (
        <Editor
          index={editor}
          plan={plan}
          scenario={scenario}
          close={() => setEditor(null)}
          save={(next) => {
            update(next);
            setEditor(null);
          }}
        />
      )}
    </main>
  );
}
