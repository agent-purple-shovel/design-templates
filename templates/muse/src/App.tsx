import React, { useState, useRef, useLayoutEffect } from "react";
import {
  ArrowUp,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Columns2,
  GitFork,
  CloudOff,
  Undo2,
  X,
  Feather,
  CornerDownRight,
} from "lucide-react";
import { story, letter, nameOf, sample } from "./story";
import { Bloom } from "./Art";
import { ConversationMap } from "./Map";
import { Compare } from "./Compare";
import "./muse.css";

export default function App() {
  const [turns, setTurns] = useState(story);
  const [current, setCurrent] = useState(2);
  const [compare, setCompare] = useState(false);
  const [map, setMap] = useState(false);
  const [fork, setFork] = useState(false);
  const [draft, setDraft] = useState("");
  const [edit, setEdit] = useState("");
  const [saved, setSaved] = useState<number[]>([]);
  const [error, setError] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const turn = turns[current];
  const adopted = saved.at(-1) ?? null;
  const value = fork ? edit : draft;
  useLayoutEffect(() => {
    if (page.current) page.current.scrollTop = 0;
  }, [current, map]);
  function pick(i: number) {
    setCompare(false);
    setCurrent(i);
    setFork(false);
    setError(false);
    setMap(false);
  }
  function send() {
    if (!value.trim()) {
      setError(true);
      field.current?.focus();
      return;
    }
    setTurns([
      ...turns,
      {
        ...sample(value.trim(), fork ? turn.parent : current),
        forkOf: fork ? current : undefined,
      },
    ]);
    if (!fork) setDraft("");
    pick(turns.length);
  }
  function adopt(i: number) {
    setSaved([...saved, i]);
    pick(i);
  }
  return (
    <div
      className="muse-app"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if ((e.target as HTMLElement).closest("select")) return;
          if (map) {
            setMap(false);
            return;
          }
          if (compare) {
            setCompare(false);
            return;
          }
          setFork(false);
          setError(false);
        }
      }}
    >
      <header className="muse-top muse-line">
        <div className="muse-brand muse-line">
          <Bloom size={35} />
          Muse
        </div>
        <div className="muse-project muse-line">
          <Feather size={17} />
          The Salt Line
        </div>
        <span className="muse-offline muse-line">
          <CloudOff size={15} />
          Offline samples
        </span>
        {compare ? (
          <button className="muse-primary" onClick={() => setCompare(false)}>
            <X size={16} />
            Close
          </button>
        ) : (
          <button
            className="muse-primary"
            aria-label="Compare replies"
            onClick={() => {
              setMap(false);
              setCompare(true);
            }}
          >
            <Columns2 size={17} />
            Compare<span className="muse-optional"> replies</span>
          </button>
        )}
      </header>
      {compare ? (
        <Compare
          turns={turns}
          current={current}
          adopt={adopt}
          adopted={adopted}
        />
      ) : (
        <div className="muse-work">
          <ConversationMap
            turns={turns}
            current={current}
            pick={pick}
            adopted={adopted}
            open={map}
            close={() => setMap(false)}
          />
          <main className={map ? "muse-behind" : ""}>
            <div
              className="muse-page"
              tabIndex={0}
              aria-label="Reading pane"
              ref={page}
            >
              <div className="muse-width">
                <div className="muse-heading muse-line">
                  <button
                    aria-label="Open map"
                    className="muse-mobile"
                    onClick={() => setMap(true)}
                  >
                    <GitFork size={18} />
                    Map
                  </button>
                  {letter(current) && <strong>{letter(current)}</strong>}
                  <h1 aria-live="polite">{turn.title}</h1>
                  <div className="muse-arrows muse-line">
                    <button
                      aria-label="Previous reply"
                      disabled={!current}
                      onClick={() => pick(current - 1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      aria-label="Next reply"
                      disabled={current === turns.length - 1}
                      onClick={() => pick(current + 1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
                <section className="muse-prompt">
                  <div className="muse-line">
                    <b>You</b>
                    <button
                      aria-label="Fork prompt"
                      onClick={() => {
                        setEdit(turn.prompt);
                        setFork(true);
                        setError(false);
                        field.current?.focus();
                      }}
                    >
                      <GitFork size={15} />
                      Fork prompt
                    </button>
                  </div>
                  <p>{turn.prompt}</p>
                </section>
                <div className="muse-author muse-line">
                  <Bloom size={26} />
                  Muse
                </div>
                <article>
                  {turn.reply.split("\n\n").map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </article>
                <div className="muse-actions muse-line" aria-live="polite">
                  {adopted === current ? (
                    <>
                      <b className="muse-line">
                        <Bookmark size={16} fill="currentColor" />
                        Adopted
                      </b>
                      <button
                        aria-label="Undo adoption"
                        onClick={() => setSaved(saved.slice(0, -1))}
                      >
                        <Undo2 size={15} />
                        Undo
                      </button>
                    </>
                  ) : (
                    <button
                      aria-label="Adopt reply"
                      onClick={() => adopt(current)}
                    >
                      <Bookmark size={16} />
                      Adopt reply
                    </button>
                  )}
                  <small>{turn.reply.split(/\s+/).length} words</small>
                </div>
              </div>
            </div>
            <div className="muse-bottom muse-width">
              {adopted !== null && adopted !== current && (
                <button className="muse-saved" onClick={() => pick(adopted)}>
                  <Bookmark size={14} />
                  Adopted · {nameOf(adopted)}
                  <ChevronRight size={14} />
                </button>
              )}
              <div className="muse-compose">
                {fork && (
                  <div className="muse-line">
                    <GitFork size={16} />
                    Forking {nameOf(current)}
                    <button
                      aria-label="Cancel fork"
                      onClick={() => {
                        setFork(false);
                        setError(false);
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
                <div className="muse-line">
                  {!fork && <CornerDownRight size={19} />}
                  <textarea
                    ref={field}
                    aria-label={fork ? "Edit prompt" : "Follow-up prompt"}
                    placeholder={
                      fork ? "Rewrite the prompt…" : "Continue this branch…"
                    }
                    rows={fork ? 3 : 1}
                    maxLength={600}
                    value={value}
                    onChange={(e) => {
                      (fork ? setEdit : setDraft)(e.target.value);
                      setError(false);
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        send();
                      }
                    }}
                  />
                  <button
                    aria-label={fork ? "Create branch" : "Send prompt"}
                    className="muse-primary"
                    onClick={send}
                  >
                    {fork && "Fork"}
                    <ArrowUp size={19} />
                  </button>
                </div>
              </div>
              {error ? (
                <small role="alert">Enter a prompt to continue.</small>
              ) : (
                <small>
                  Deterministic offline samples · Changes reset on reload
                </small>
              )}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
