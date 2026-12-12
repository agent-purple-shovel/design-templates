import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Undo2,
  Redo2,
  ShieldCheck,
  Play,
  Pencil,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Terminal,
  Clock3,
  X,
  Cable,
  Check,
  TriangleAlert,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import {
  initial,
  source,
  ports,
  label,
  ids,
  steps,
  leads,
  simulate,
  issue,
  fieldIssue,
  type Flow,
  type Step,
  type Port,
} from "./flow";
import { Canvas } from "./Canvas";
import { Brand, Symbol } from "./Symbol";
import "./style.css";

function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog
      .querySelector<HTMLElement>("[data-start],input[type=text],input:checked")
      ?.focus();
    return () => dialog.close?.();
  }, []);
  return (
    <dialog
      ref={ref}
      className="conduit-dialog"
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
type Editor = Step | "name" | "connections";
type EditProps = { flow: Flow; save: (f: Flow) => void; close: () => void };
function EditorForm({
  flow,
  save,
  close,
  id,
}: { id: Step | "name" } & EditProps) {
  const [value, set] = useState(id === "name" ? flow.name : flow.settings[id]);
  const error =
    id === "name"
      ? value.trim()
        ? ""
        : "Enter a workflow name."
      : fieldIssue(id, value);
  const field = id === "name" ? "Workflow name" : steps[id].field;
  const numeric = id === "deal" || id === "enrich" || id === "score";
  return (
    <Dialog
      title={id === "name" ? "Rename workflow" : steps[id].title}
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!error)
            save(
              id === "name"
                ? { ...flow, name: value.trim() }
                : {
                    ...flow,
                    settings: {
                      ...flow.settings,
                      [id]: numeric ? String(Number(value)) : value.trim(),
                    },
                  },
            );
        }}
      >
        {id === "form" ? (
          <fieldset>
            <legend>{field}</legend>
            {leads.map((l, i) => (
              <label key={l.name} className="conduit-person">
                <input
                  type="radio"
                  name="lead"
                  checked={String(i) === value}
                  onChange={() => set(String(i))}
                />
                <span>
                  {l.name}
                  <small>{l.company}</small>
                </span>
                <span>{l.score} pts</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <label>
            {field}
            <input
              aria-label={field}
              type="text"
              maxLength={36}
              inputMode={numeric ? "numeric" : "text"}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        )}
        {id === "score" && (
          <p>
            Scores at or above this threshold follow Yes. Lower scores follow
            No.
          </p>
        )}
        {id === "enrich" && (
          <p>Add points for a matched company. Scores are capped at 100.</p>
        )}
        {id === "form" && (
          <p>
            Choose a fictional lead and starting score. All steps run locally in
            simulation.
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="conduit-primary" disabled={!!error}>
            Save changes
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
function Connections({ flow, save, close, port }: EditProps & { port?: Port }) {
  const [links, set] = useState(flow.links);
  const error = issue(links);
  return (
    <Dialog title="Connections" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...flow, links });
        }}
      >
        <p>Route each output to one step. Use each destination once.</p>
        {ports.map((p) => (
          <label key={p} className="conduit-link">
            {label(p)} <ArrowRight size={15} />
            <select
              aria-label={"After " + label(p)}
              data-start={p === port ? "" : undefined}
              value={links[p]}
              onChange={(e) => set({ ...links, [p]: e.target.value })}
            >
              <option value="">Disconnected</option>
              {ids
                .filter((id) => id !== "form" && id !== source(p))
                .map((id) => (
                  <option value={id} key={id}>
                    {steps[id].title}
                  </option>
                ))}
            </select>
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="conduit-primary">Apply connections</button>
        </footer>
      </form>
    </Dialog>
  );
}

export default function App() {
  const [history, setHistory] = useState([initial]);
  const [index, setIndex] = useState(0);
  const flow = history[index];
  const [editor, setEditor] = useState<Editor | null>(null);
  const [port, setPort] = useState<Port>();
  const [notice, setNotice] = useState<string>();
  const [log, setLog] = useState(false);
  const [run, setRun] = useState<{
    flow: Flow;
    rows: ReturnType<typeof simulate>;
  }>();
  const [count, setCount] = useState(0);
  const rows = run?.flow === flow ? run.rows : [];
  const running = count < rows.length;
  const lead = leads[+flow.settings.form];
  const close = () => setEditor(null);
  function go(n: number) {
    setIndex(n);
    setNotice(undefined);
    setLog(false);
    setRun(undefined);
    setCount(0);
  }
  function save(next: Flow) {
    if (JSON.stringify(next) !== JSON.stringify(flow)) {
      setHistory([...history.slice(0, index + 1), next]);
      go(index + 1);
    }
    close();
  }
  function connect(p?: Port) {
    setPort(p);
    setEditor("connections");
  }
  function validate(test: boolean) {
    const error = issue(flow.links);
    setNotice(
      error || (test ? undefined : "All 7 steps connected. Ready to test."),
    );
    if (error || !test) return;
    setLog(false);
    setCount(0);
    setRun({ flow, rows: simulate(flow) });
  }
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setCount(count + 1);
      if (count + 1 === rows.length) setLog(true);
    }, 260);
    return () => clearTimeout(timer);
  }, [count, running, rows.length]);
  const props = { flow, save, close };
  return (
    <main
      className="conduit-app"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !editor) {
          setNotice(undefined);
          setLog(false);
        }
      }}
    >
      <header className="conduit-head">
        <div className="conduit-logo">
          <Brand />
          <span>Conduit</span>
        </div>
        <span className="conduit-rule" />
        <button
          aria-label="Rename workflow"
          className="conduit-title"
          disabled={running}
          onClick={() => setEditor("name")}
        >
          <span>{flow.name}</span>
          <Pencil size={14} />
        </button>
        <div className="conduit-actions">
          <div className="conduit-history">
            <button
              aria-label="Undo"
              title="Undo"
              disabled={running || index === 0}
              onClick={() => go(index - 1)}
            >
              <Undo2 />
            </button>
            <button
              aria-label="Redo"
              title="Redo"
              disabled={running || index === history.length - 1}
              onClick={() => go(index + 1)}
            >
              <Redo2 />
            </button>
            <span className="conduit-rule" />
          </div>
          <button
            className="conduit-validate"
            aria-label="Validate"
            disabled={running}
            onClick={() => validate(false)}
          >
            <ShieldCheck size={18} />
            <span>Validate</span>
          </button>
          <button
            className="conduit-primary"
            disabled={running}
            onClick={() => validate(true)}
          >
            {running ? (
              <LoaderCircle size={16} />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
            {running ? "Testing" : "Run test"}
          </button>
        </div>
      </header>
      <section className="conduit-canvas" aria-label="Workflow editor">
        <div className="conduit-inputs">
          <button
            className="conduit-tools conduit-sample"
            aria-label="Choose test input"
            disabled={running}
            onClick={() => setEditor("form")}
          >
            <span className="conduit-muted">Test input</span>
            <span className="conduit-avatar">
              {lead.name.split(" ").map((x) => x[0])}
            </span>
            {lead.name}
            <ChevronDown size={14} />
          </button>
          <button
            className="conduit-tools conduit-connect"
            disabled={running}
            onClick={() => connect()}
          >
            <Cable size={17} />
            Connect
          </button>
        </div>
        <Canvas
          flow={flow}
          running={running}
          done={rows.slice(0, count).map((r) => r.id)}
          open={setEditor}
          connect={connect}
        />
        {notice && (
          <div role="status" className="conduit-notice">
            {issue(flow.links) ? <TriangleAlert /> : <CheckCircle2 />}
            {notice}
            {issue(flow.links) && (
              <button onClick={() => connect()}>Edit connections</button>
            )}
            <button aria-label="Dismiss" onClick={() => setNotice(undefined)}>
              <X size={17} />
            </button>
          </div>
        )}
      </section>
      <section className="conduit-log">
        <button
          className="conduit-summary"
          aria-expanded={log}
          aria-label="Run log"
          onClick={() => setLog(!log)}
        >
          <Terminal size={18} />
          Run log
          <span className="conduit-rule" />
          <span aria-live="polite">
            {rows.length ? (
              running ? (
                "Testing " + steps[rows[count].id].title
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Test passed
                </>
              )
            ) : (
              "No runs yet"
            )}
          </span>
          {rows.length > 0 && !running && (
            <span className="conduit-timing">
              {rows.length} steps <Clock3 size={14} />
              {rows.reduce((n, r) => n + r.ms, 0)} ms
            </span>
          )}
          {log ? <ChevronDown /> : <ChevronUp />}
        </button>
        {log && (
          <div className="conduit-results">
            {rows.length ? (
              <>
                <p>Simulated results for {lead.name} · No external actions</p>
                {rows.slice(0, count).map((r) => (
                  <details key={r.id}>
                    <summary>
                      <Symbol id={r.id} />
                      {steps[r.id].title}
                      <span>{r.ms} ms</span>
                      <Check size={16} />
                      <ChevronDown size={15} />
                    </summary>
                    <p>Input · {r.input}</p>
                    <p>Output · {r.output}</p>
                  </details>
                ))}
                {!running && (
                  <p>
                    Skipped ·{" "}
                    {ids
                      .filter((id) => !rows.some((r) => r.id === id))
                      .map((id) => steps[id].title)
                      .join(", ")}
                  </p>
                )}
              </>
            ) : (
              <p>
                Choose a test input and run a test to inspect each step here.
              </p>
            )}
          </div>
        )}
      </section>
      {editor === "connections" ? (
        <Connections {...props} port={port} />
      ) : (
        editor && <EditorForm {...props} id={editor} />
      )}
    </main>
  );
}
