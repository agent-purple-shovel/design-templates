import React, { useRef, useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Check,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Proof } from "./Proof";
import {
  poster,
  papers,
  inks,
  sizes,
  quote,
  money,
  remaining,
  initial,
  setInk,
  type Run,
} from "./shop";
import "./style.css";

const label = "font-mono text-xs font-semibold uppercase tracking-wider";
const dot =
  "inline-block size-3.5 shrink-0 rounded-full border border-black/10";

function LightTable({ run }: { run: Run }) {
  const [visible, show] = useState([true, true]);
  return (
    <section
      aria-label="Live proof"
      className="mat sticky top-0 z-10 flex flex-col items-center justify-center gap-4 lg:gap-8"
    >
      <figure className="sheet relative shadow-[1px_4px_10px_#0002,0_1px_2px_#0002]">
        {[
          "-top-5 -left-5",
          "-top-5 -right-5",
          "-bottom-5 -left-5",
          "-bottom-5 -right-5",
        ].map((pos) => (
          <Plus
            key={pos}
            className={"absolute " + pos}
            size={16}
            strokeWidth={1.25}
            aria-hidden
          />
        ))}
        <Proof run={run} visible={visible} />
        <figcaption className="sr-only">
          {poster.band} · {poster.date} · {poster.venue} · {poster.details}
        </figcaption>
      </figure>
      <div className="flex rounded-full border border-black/20 bg-white shadow-sm">
        {run.plates.map((ink, i) => {
          const Icon = visible[i] ? Eye : EyeOff;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Plate ${i + 1}, ${ink.name}`}
              aria-pressed={visible[i]}
              title={`${visible[i] ? "Lift" : "Show"} ${ink.name} plate`}
              onClick={() => show(visible.map((v, j) => (i === j ? !v : v)))}
              className="flex h-10 items-center gap-2 first:rounded-l-full last:rounded-r-full px-4 text-sm font-medium hover:bg-black/5 lg:h-11 lg:px-5"
            >
              <span className={dot} style={{ background: ink.colour }} />
              <span className={visible[i] ? "" : "line-through"}>
                Plate {i + 1}
              </span>
              <Icon aria-hidden size={17} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function OrderSlip({
  queue,
  add,
  run,
  edit,
}: {
  queue: Run[];
  add: (run: Run) => void;
  run: Run;
  edit: (run: Run) => void;
}) {
  const { paper, plates, quantity } = run;
  const { stock, printing, setup, total } = quote(run);
  const left = remaining(paper, queue);
  const blocked = quantity > left;
  return (
    <section className="slip px-6 sm:px-10 flex flex-col justify-center py-7 lg:py-10">
      <div className="flex justify-between items-center border-b border-dashed border-black/40 pb-4">
        <span className={label}>Order slip</span>
        <span className={label}>
          Nº {String(queue.length + 1).padStart(3, "0")}
        </span>
      </div>
      <div className="pt-5">
        <h1 className="text-[2.25rem] font-bold tracking-[-0.055em] leading-tight">
          {poster.name}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Two-colour screen print &nbsp; / &nbsp; {poster.size}
        </p>
      </div>
      <fieldset className="mt-7">
        <legend className="w-full flex items-center justify-between gap-2 flex-wrap">
          <strong>Paper stock</strong>
          <span className="text-sm">
            {paper.name} · {paper.gsm} gsm
          </span>
        </legend>
        <div className="mt-3 flex gap-2.5">
          {papers.map((p) => {
            const sold = remaining(p, queue) === 0;
            const name = p.name + (sold ? ", sold out" : "");
            return (
              <button
                key={p.name}
                aria-pressed={paper === p}
                aria-label={name}
                title={name}
                style={{ backgroundColor: p.colour }}
                onClick={() => edit({ ...run, paper: p })}
                className={
                  "relative flex-1 h-12 border border-black/20 rounded-md grid place-items-center aria-pressed:outline-2 aria-pressed:outline-offset-2 " +
                  (sold ? "sold" : "")
                }
              >
                {paper === p && <Check size={18} aria-hidden />}
              </button>
            );
          })}
        </div>
        <p
          role="status"
          className={
            "mt-3 text-[13px] flex items-center gap-2 " +
            (blocked ? "text-red-800" : "text-neutral-600")
          }
        >
          <span
            className={
              "rounded-full size-2 shrink-0 " +
              (blocked ? "bg-red-700" : "bg-emerald-700")
            }
          />
          {!left
            ? "Sold out · Proof only. Choose another paper."
            : blocked
              ? `Only ${left} sheets left. Try a smaller run or change paper.`
              : `${left} sheets available`}
        </p>
      </fieldset>
      <fieldset className="mt-6">
        <legend className="font-bold">Ink plates</legend>
        <div className="flex items-center gap-1.5 mt-2.5">
          {plates.map((ink, i) => (
            <React.Fragment key={i}>
              {i === 1 && (
                <button
                  aria-label="Swap inks"
                  title="Swap inks"
                  className="grid size-10 place-items-center rounded-full hover:bg-black/5"
                  onClick={() =>
                    edit({ ...run, plates: [plates[1], plates[0]] })
                  }
                >
                  <ArrowLeftRight size={18} />
                </button>
              )}
              <label className="flex-1 relative min-w-0">
                <span
                  className={
                    dot +
                    " absolute top-1/2 -translate-y-1/2 left-3 pointer-events-none"
                  }
                  style={{ background: ink.colour }}
                />
                <select
                  aria-label={`Plate ${i + 1} ink`}
                  value={ink.name}
                  className="ink-picker w-full appearance-none hover:border-black rounded-md border border-black/30 h-11 pl-8 pr-5 text-sm font-medium"
                  onChange={(e) =>
                    edit({
                      ...run,
                      plates: setInk(plates, i, inks[e.target.selectedIndex]),
                    })
                  }
                >
                  {inks.map((option) => (
                    <option
                      key={option.name}
                      value={option.name}
                      style={{ "--ink": option.colour } as React.CSSProperties}
                    >
                      {option.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  aria-hidden
                  className="absolute top-1/2 -translate-y-1/2 right-2 pointer-events-none"
                />
              </label>
            </React.Fragment>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-6">
        <legend className="font-bold">Run size</legend>
        <div className="flex gap-2 mt-2.5">
          {sizes.map((n) => (
            <button
              key={n}
              aria-pressed={quantity === n}
              className="flex-1 rounded-md h-11 border border-black/30 aria-pressed:bg-neutral-900 aria-pressed:text-white font-medium hover:border-black"
              onClick={() => edit({ ...run, quantity: n })}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <dl
        aria-live="polite"
        className="mt-7 border-t border-dashed border-black/40 pt-4 grid grid-cols-[1fr_auto] gap-y-1 text-sm [&_dd]:text-right [&_dd]:font-mono"
      >
        <dt>Screen setup × {plates.length}</dt>
        <dd>{money(setup)}</dd>
        <dt>
          {paper.name} paper × {quantity}
        </dt>
        <dd>{money(stock)}</dd>
        <dt>Printing × {quantity}</dt>
        <dd>{money(printing)}</dd>
        <dt className="text-xl font-bold mt-3">
          Total <span className="text-xs font-normal">AUD</span>
        </dt>
        <dd className="mt-3 text-xl font-bold">{money(total)}</dd>
      </dl>
      <button
        className="mt-5 flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-700 text-white h-13 rounded-md font-semibold disabled:opacity-50"
        disabled={blocked}
        onClick={() => add(run)}
      >
        <Plus aria-hidden size={20} />
        Add run to queue
      </button>
    </section>
  );
}

export default function App() {
  const [run, edit] = useState(initial);
  const [queue, setQueue] = useState<Run[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();
  return (
    <main className="overprint bg-[#fffef9] text-neutral-900">
      <header className="flex items-center justify-between px-5 sm:px-9 h-17 border-b border-black/25">
        <div className="flex gap-2 items-center text-2xl font-bold tracking-[-.06em]">
          <span className="flex -space-x-2.5" aria-hidden>
            <span className="size-6 bg-[#fa3928] rounded-full" />
            <span className="size-6 bg-[#194bef] rounded-full mix-blend-multiply" />
          </span>
          Overprint
        </div>
        <button
          onClick={open}
          className="flex items-center gap-2 text-sm font-semibold border rounded-full h-10 px-3 hover:bg-black/5"
        >
          <Layers size={17} aria-hidden />
          Print queue{" "}
          <span className="bg-neutral-900 text-white rounded-full px-1.5 text-xs leading-5">
            {queue.length}
          </span>
        </button>
      </header>
      <div className="press lg:grid">
        <LightTable run={run} />
        <OrderSlip
          run={run}
          edit={edit}
          queue={queue}
          add={(run) => {
            setQueue([...queue, run]);
            open();
          }}
        />
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="queue-title"
        onClose={() => {
          // Adding the last sheets can disable the button that opened the dialog.
          if (document.activeElement === document.body) {
            dialog.current?.parentElement
              ?.querySelector<HTMLButtonElement>(
                ".slip button[aria-pressed=true]",
              )
              ?.focus();
          }
        }}
        className="m-auto w-[min(92vw,450px)] max-h-[85dvh] rounded-lg bg-[#fffef9] p-6 backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between">
          <h2 id="queue-title" className="text-2xl font-bold tracking-tight">
            Print queue
          </h2>
          <button
            aria-label="Close queue"
            onClick={() => dialog.current?.close()}
            className="p-2"
          >
            <X size={20} />
          </button>
        </div>
        <div aria-live="polite">
          {!queue.length && (
            <p className="my-6">
              Your queue is empty. Add a run to reserve paper.
            </p>
          )}
          {queue.map((run, i) => (
            <article
              key={i}
              className="border-b border-dashed border-black/30 flex gap-4 items-center py-5 text-sm"
            >
              <div className="w-17 shrink-0">
                <Proof run={run} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold">
                  {run.quantity} × {poster.name}
                </h3>
                <p>
                  {run.paper.name} · {run.paper.gsm} gsm
                </p>
                <p>{run.plates.map((p) => p.name).join(" + ")}</p>
                <strong>{money(quote(run).total)}</strong>
              </div>
              <button
                aria-label={`Remove run ${i + 1}`}
                className="p-2"
                onClick={() => setQueue(queue.filter((_, j) => i !== j))}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
          <p className="mt-5 flex justify-between font-bold">
            Total AUD{" "}
            <span>
              {money(queue.reduce((sum, r) => sum + quote(r).total, 0))}
            </span>
          </p>
        </div>
        <button
          onClick={() => dialog.current?.close()}
          className="mt-6 bg-neutral-900 text-white rounded-md w-full h-12 font-semibold"
        >
          {queue.length ? "Configure next run" : "Back to proof"}
        </button>
      </dialog>
    </main>
  );
}
