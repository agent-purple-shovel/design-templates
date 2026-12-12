import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Columns2,
  RotateCcw,
  X,
} from "lucide-react";
import { questions, type Specimen, type Trait } from "./collection";
import {
  differences,
  explainMatch,
  findMatches,
  repairs,
  type Answers,
} from "./key";
import { Plate } from "./Plate";
import { Mark, Print } from "./Marks";

const unknown = "Not sure";
const number = (n: number) => String(n).padStart(2, "0");
const total = (n: number) => (n === 1 ? "1 specimen" : n + " specimens");

export default function FieldKey({ items }: { items: Specimen[] }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [active, setActive] = useState<Trait>("underside");
  const [inspect, setInspect] = useState<Specimen[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const question = questions.find((q) => q.key === active)!;
  const matches = findMatches(items, answers);
  const changes = differences(inspect);
  const decisive =
    matches.length === 1 ? explainMatch(items, answers, matches[0]) : undefined;
  const complete = questions.every((q) => answers[q.key]);
  function edit(key: Trait) {
    setActive(key);
    heading.current?.focus();
  }
  function answer(value: NonNullable<Answers[Trait]>) {
    const next = { ...answers };
    // Keep observation order so the explanation follows the visitor’s last edit.
    delete next[active];
    Object.assign(next, { [active]: value });
    setAnswers(next);
    const remaining = questions.find((q) => !next[q.key]);
    if (remaining && findMatches(items, next).length) edit(remaining.key);
  }
  function open(selected: Specimen[]) {
    setInspect(selected);
    dialog.current?.showModal();
  }
  return (
    <main className="folio min-h-screen">
      <div className="sheet mx-auto">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1>Spore Print</h1>
            <span className="subtitle">A field key to fictional fungi</span>
          </div>
          <div className="flex items-center gap-3">
            <em>Plate No. 08</em>
            <Print />
          </div>
        </header>
        <section className="quiz text-center" aria-label="Field key">
          <nav
            className="steps flex justify-center items-center"
            aria-label="Edit observations"
          >
            {questions.map(({ key, label }, i) => (
              <button
                key={key}
                aria-label={answers[key] ? label + ", " + answers[key] : label}
                aria-current={active === key ? "step" : undefined}
                onClick={() => edit(key)}
              >
                <span>
                  {answers[key] ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    i + 1
                  )}
                </span>
                <b>
                  {answers[key] && <small>{label}</small>}
                  {answers[key] ?? label}
                </b>
              </button>
            ))}
          </nav>
          <h2 ref={heading} tabIndex={-1} aria-live="polite">
            {question.prompt}
          </h2>
          <div className="choices grid grid-cols-2 sm:flex sm:justify-center">
            {([...question.options, unknown] as const).map((value) => (
              <button
                key={value}
                aria-pressed={answers[active] === value}
                onClick={() => answer(value)}
              >
                <Mark trait={active} value={value} />
                {value}
              </button>
            ))}
          </div>
        </section>
        <section aria-label="Results">
          <div className="results flex items-center justify-between gap-2">
            <h3 role="status">
              {matches.length === items.length
                ? "All specimens"
                : matches.length === 1
                  ? "One match"
                  : "Matching specimens"}{" "}
              <span>{number(matches.length)}</span>
            </h3>
            {Object.keys(answers).length > 0 ? (
              <button
                className="reset"
                onClick={() => {
                  setAnswers({});
                  edit("underside");
                }}
              >
                <RotateCcw size={15} />
                Start over
              </button>
            ) : (
              <em>Choose a specimen to examine</em>
            )}
          </div>
          {matches.length === 0 ? (
            <div className="empty text-center">
              <h4>No specimen fits all your observations.</h4>
              <p>
                Keep the other answers and mark the suggested traits as
                uncertain.
              </p>
              {repairs(items, answers)
                .sort(
                  (a, b) =>
                    Number(a.keys.includes(active)) -
                    Number(b.keys.includes(active)),
                )
                .map(({ keys, revised, count }) => (
                  <button
                    className="action"
                    key={keys.join()}
                    onClick={() => {
                      setAnswers(revised);
                      edit(keys[0]);
                    }}
                  >
                    Relax{" "}
                    {keys.map((k) => answers[k] + " (" + k + ")").join(" and ")}{" "}
                    <ArrowRight size={16} /> {total(count)}
                  </button>
                ))}
            </div>
          ) : (
            <>
              {matches.length === 2 && (
                <div className="compare flex items-center justify-center">
                  <button className="action" onClick={() => open(matches)}>
                    <Columns2 size={17} />
                    Compare both
                  </button>
                </div>
              )}
              {decisive && <p className="reason text-center">{decisive}</p>}
              {complete && matches.length > 2 && (
                <p className="reason text-center">
                  Select an observation above to refine the key.
                </p>
              )}
              <div
                className="plates grid"
                data-count={Math.min(matches.length, 3)}
              >
                {matches.map((s) => (
                  <button
                    className="study"
                    key={s.name}
                    onClick={() => open([s])}
                  >
                    <Plate art={s.art} />
                    <span className="caption">
                      <i>Fig. {number(items.indexOf(s) + 1)}</i>
                      {s.name}
                      <ChevronRight size={16} aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
        <footer className="flex justify-between">
          <span>Spore Print</span>
          <em>A field key to fictional fungi</em>
        </footer>
      </div>
      <dialog
        onClose={() => setInspect([])}
        ref={dialog}
        aria-labelledby="detail-title"
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} />
        </button>
        <h2 id="detail-title">
          {inspect.length === 2 ? "Side by side" : inspect[0]?.name}
        </h2>
        <div className="flex justify-center">
          {inspect.map((s) => (
            <div className="detail" key={s.name}>
              <Plate art={s.art} />
              {inspect.length === 2 && <h4>{s.name}</h4>}
            </div>
          ))}
        </div>
        {inspect.length === 2 && (
          <p>
            {changes.length
              ? "Look at the " +
                changes.map((q) => q.label.toLowerCase()).join(" and ") +
                "."
              : "No recorded difference."}
          </p>
        )}
        {questions.map((q) => (
          <div className="row" key={q.key} data-different={changes.includes(q)}>
            <div className="flex">
              {inspect.map((s) => (
                <span key={s.name}>
                  <span className="sr-only">
                    {s.name} {q.label}{" "}
                  </span>
                  {s.traits[q.key] ?? "Unknown"}
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                dialog.current?.close();
                edit(q.key);
              }}
            >
              {q.label}
              <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </dialog>
    </main>
  );
}
