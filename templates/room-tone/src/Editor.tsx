import { useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown, Keyboard, Scissors, X } from "lucide-react";
import { speakers, type Clip, type Source } from "./archive";
import { clock, keyFor, passage } from "./ranges";
import { Timeline } from "./Timeline";
import { Paper } from "./Paper";

function Header() {
  const help = useRef<HTMLDialogElement>(null);
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <path
            stroke="var(--rust)"
            strokeWidth="3.6"
            strokeLinecap="round"
            d="M3 13v6m6-11v16m6-21v26m6-20v14m6-11v8"
          />
        </svg>
        <strong>Room Tone</strong>
      </div>
      <button
        className="flex gap-2 items-center"
        onClick={() => help.current?.showModal()}
      >
        <Keyboard size={19} />
        Shortcuts
      </button>
      <dialog ref={help} aria-label="Selecting passages">
        <div className="flex items-center justify-between">
          <h2>Select a passage</h2>
          <button aria-label="Close" onClick={() => help.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Click or tap the first line, then the last. For a single line, clip
          after the first tap. You can also Shift-click to extend.
        </p>
        <p>
          Use ← or → on the timing strip and Enter to jump. Use ↑ or ↓ in the
          transcript to choose a line. Hold Shift with the arrows to extend or
          shrink the range. Press Enter or Space to set an endpoint.
        </p>
        <p>
          Tab to Clip selection, or press C on a line. Use a quotation’s
          timecode to return to its source.
        </p>
      </dialog>
    </header>
  );
}

export function Editor({
  sources,
  initialEdit,
  opening,
}: {
  sources: Source[];
  initialEdit: Clip[];
  opening: Clip;
}) {
  // Shorter replacement interviews can invalidate the example edit.
  function available(clip: Clip) {
    return sources.some(
      (s) =>
        s.id === clip.source &&
        clip.first >= 0 &&
        clip.last >= clip.first &&
        clip.last < s.lines.length,
    );
  }
  const [clips, setClips] = useState(() => initialEdit.filter(available));
  const [selection, setSelection] = useState(() =>
    available(opening) ? opening : { source: sources[0].id, first: 0, last: 0 },
  );
  const [anchor, setAnchor] = useState(selection.first);
  const [pending, setPending] = useState(false);
  const [showPaper, setShowPaper] = useState(false);
  const [message, setMessage] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const focusTarget = useRef<"line" | "reset" | "added" | number | null>(null);
  const source = sources.find((s) => s.id === selection.source)!;
  const { first, last } = selection;
  const cursor = anchor === first ? last : first;
  const duplicate = clips.findIndex((c) => keyFor(c) === keyFor(selection));
  const range = passage(source, selection).range;
  const amount = last - first + 1;

  useLayoutEffect(() => {
    const target = focusTarget.current;
    if (target === null) return;
    focusTarget.current = null;
    const root = panel.current!;
    const rows = root.querySelectorAll<HTMLButtonElement>(".line");
    const links = root.querySelectorAll<HTMLButtonElement>(".jump");
    if (target === "reset") {
      root.querySelector(".sentences")!.scrollTop = 0;
      return;
    }
    if (target === "line") {
      rows[cursor].focus({ preventScroll: true });
      const list = root.querySelector(".sentences")!;
      const top = rows[Math.max(0, first - 1)].offsetTop;
      const after = rows[Math.min(rows.length - 1, last + 1)];
      const bottom = after.offsetTop + after.offsetHeight;
      if (bottom - top <= list.clientHeight)
        list.scrollTop = top - (list.clientHeight - (bottom - top)) / 2;
      else rows[cursor].scrollIntoView?.({ block: "nearest" });
    } else if (target === "added") {
      links[links.length - 1].scrollIntoView?.({ block: "nearest" });
    } else
      (links[target] ?? root.querySelector<HTMLElement>(".paper h2"))?.focus();
  });
  function select(i: number, extend = false, point = false) {
    const continueRange = extend || (point && pending);
    const start = continueRange ? anchor : i;
    setAnchor(start);
    setSelection({
      source: source.id,
      first: Math.min(start, i),
      last: Math.max(start, i),
    });
    setPending(point && !continueRange);
    setMessage("");
  }
  function jump(clip: Clip, reset = false) {
    setShowPaper(false);
    setSelection({ ...clip });
    setAnchor(clip.first);
    setPending(false);
    setMessage("");
    focusTarget.current = reset ? "reset" : "line";
  }
  function add() {
    if (duplicate >= 0) return;
    setClips([...clips, selection]);
    setPending(false);
    setMessage(`Added extract ${clips.length + 1}.`);
    focusTarget.current = "added";
  }
  return (
    <main className="tone" ref={panel} data-paper={showPaper}>
      <Header />
      <Timeline
        source={source}
        selection={selection}
        onSeek={(i) => jump({ source: source.id, first: i, last: i })}
      />
      <nav className="tabs" aria-label="Workspace">
        <button aria-pressed={!showPaper} onClick={() => setShowPaper(false)}>
          Transcript
        </button>
        <button aria-pressed={showPaper} onClick={() => setShowPaper(true)}>
          Paper edit ({clips.length})
        </button>
      </nav>
      <div className="desk grid min-h-0">
        <section
          className="transcript flex flex-col min-h-0"
          aria-label="Transcript"
        >
          <div className="heading flex items-center justify-between gap-2">
            <h2>Transcript</h2>
            <label className="relative min-w-0">
              <select
                className="appearance-none"
                aria-label="Interview"
                value={source.id}
                onChange={(e) =>
                  jump({ source: e.target.value, first: 0, last: 0 }, true)
                }
              >
                {sources.map((item, i) => (
                  <option key={item.id} value={item.id}>
                    Interview {String(i + 1).padStart(2, "0")} ·{" "}
                    {speakers[item.guest]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="absolute right-3 top-3 pointer-events-none"
                size={16}
              />
            </label>
          </div>
          <div
            className="sentences relative overflow-y-auto flex-1"
            role="group"
            aria-label="Select first and last lines, or use Shift and arrow keys"
          >
            {source.lines.map(([time, id, sentence], i) => {
              const chosen = i >= first && i <= last;
              return (
                <button
                  className="line grid w-full text-left"
                  key={source.id + time}
                  tabIndex={i === cursor ? 0 : -1}
                  aria-pressed={chosen}
                  onClick={(e) => select(i, e.shiftKey, true)}
                  onKeyDown={(e) => {
                    if (e.metaKey || e.ctrlKey || e.altKey) return;
                    if (e.key.toLowerCase() === "c") {
                      e.preventDefault();
                      add();
                      return;
                    }
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                    e.preventDefault();
                    const next = i + (e.key === "ArrowDown" ? 1 : -1);
                    if (!source.lines[next]) return;
                    select(next, e.shiftKey);
                    focusTarget.current = "line";
                  }}
                >
                  <span className="who font-mono" title={speakers[id]}>
                    <b aria-label={speakers[id]}>{id.toUpperCase()}</b>
                    <span>{clock(time)}</span>
                  </span>
                  <span>{sentence}</span>
                  {chosen && <Check size={16} className="check" />}
                </button>
              );
            })}
          </div>
          <footer className="flex items-center justify-between gap-2">
            <div aria-live="polite">
              <strong>
                {amount} {amount === 1 ? "line" : "lines"} selected
              </strong>{" "}
              <span className="font-mono">{range}</span>
              {pending && <small>Choose the last line to extend</small>}
            </div>
            <button
              className="clip flex items-center justify-center gap-2"
              aria-disabled={duplicate >= 0}
              onClick={add}
            >
              {duplicate >= 0 ? (
                <>
                  <Check size={17} />
                  In edit · #{duplicate + 1}
                </>
              ) : (
                <>
                  <Scissors size={17} />
                  Clip selection
                </>
              )}
            </button>
          </footer>
        </section>
        <Paper
          sources={sources}
          clips={clips}
          jump={(c) => jump(c)}
          update={(next, note, focus) => {
            setClips(next);
            setMessage(note);
            focusTarget.current = focus;
          }}
        />
      </div>
      <span className="sr-only" role="status">
        {message}
      </span>
    </main>
  );
}
