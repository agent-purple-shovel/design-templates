import React, { useState, useRef, useLayoutEffect } from "react";
import {
  BookOpen,
  ChevronDown,
  Download,
  LayoutGrid,
  X,
  Check,
} from "lucide-react";
import Editor from "./Editor";
import Preview from "./Preview";
import Print from "./Print";
import { examples, parse, reference } from "./language";
import "./forge.css";

function sketch(index: number) {
  const { name, source } = examples[index];
  return {
    name,
    source,
    scene: parse(source).scene!,
    error: undefined as ReturnType<typeof parse>["error"],
  };
}
type Sketch = ReturnType<typeof sketch>;

function Reference({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="forge-reference"
      ref={ref}
      aria-label="Language reference"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="forge-bar">
          <BookOpen /> Language reference
          <button aria-label="Close reference" onClick={close}>
            <X />
          </button>
        </div>
        <div className="forge-guide">
          <p>
            Write one command per line. Start a comment with <code>//</code>.
            Edit any value to redraw. Undo with Ctrl or ⌘ Z.
          </p>
          <p>
            Each shape follows an orbit on a 1200 × 1000 canvas. Use whole
            numbers except for stroke. Later settings replace earlier ones,
            except ink.
          </p>
          <dl>
            {reference.map(([command, description]) => (
              <div key={command}>
                <dt>{command}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <p>
            Numbers above show defaults. Paper defaults to #0a0b0e and ink to
            #ff5722. Limit each script to 100 lines and 4,096 characters.
          </p>
          <p>
            Playback loops every 12 seconds. Export captures the current frame
            at the original scale.
          </p>
        </div>
      </div>
    </dialog>
  );
}

function save(svg: SVGSVGElement, name: string) {
  const file = new XMLSerializer().serializeToString(svg);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "image/svg+xml" }));
  link.download = name.toLowerCase().replaceAll(" ", "-") + ".svg";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function App() {
  const [history, setHistory] = useState(() => [sketch(0)]);
  const [index, setIndex] = useState(0);
  const [examplesOpen, showExamples] = useState(false);
  const [guide, showGuide] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const options = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const current = history[index];
  function commit(next: Sketch) {
    const updated = [...history.slice(0, index + 1), next].slice(-101);
    setHistory(updated);
    setIndex(updated.length - 1);
  }
  function edit(source: string) {
    const { scene, error } = parse(source);
    commit({ ...current, source, scene: scene ?? current.scene, error });
  }
  useLayoutEffect(() => {
    if (!examplesOpen) return;
    function outside(e: Event) {
      if (!options.current?.contains(e.target as Node)) showExamples(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [examplesOpen]);
  return (
    <main
      className={"forge-app" + (expanded ? " forge-expanded" : "")}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || guide) return;
        if (examplesOpen) {
          showExamples(false);
          trigger.current?.focus();
        } else setExpanded(false);
      }}
    >
      <header className="forge-top">
        <span className="forge-brand">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            aria-hidden="true"
            fill="currentColor"
          >
            <path d="M1 9 7 2h25l-6 7zm0 10 6-7h17l-6 7zm0 10 6-7h9l-6 7z" />
          </svg>
          Forge
        </span>
        <span className="forge-name">{current.name}</span>
        <div ref={options} className="forge-examples">
          <button
            aria-label="Examples"
            title="Examples"
            aria-expanded={examplesOpen}
            ref={trigger}
            onClick={() => showExamples(!examplesOpen)}
          >
            <LayoutGrid />
            <span>Examples</span>
            <ChevronDown size={14} />
          </button>
          {examplesOpen && (
            <div className="forge-list">
              {examples.map(({ name, source }, i) => (
                <button
                  key={name}
                  aria-label={name}
                  onClick={() => {
                    if (source !== current.source) commit(sketch(i));
                    setExpanded(false);
                    showExamples(false);
                    trigger.current?.focus();
                  }}
                >
                  <Print scene={sketch(i).scene} seconds={2} />
                  {name}
                  {source === current.source && <Check />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          title="Reference"
          aria-label="Reference"
          onClick={() => showGuide(true)}
        >
          <BookOpen />
          <span>Reference</span>
        </button>
        <button
          className="forge-export"
          aria-label="Export SVG"
          title="Export SVG"
          disabled={!!current.error}
          onClick={() =>
            save(stage.current!.querySelector("svg")!, current.name)
          }
        >
          <Download />
          <span>Export SVG</span>
        </button>
      </header>
      <div className="forge-work">
        <Editor
          name={current.name}
          source={current.source}
          error={current.error}
          change={edit}
          undo={index > 0 ? () => setIndex(index - 1) : undefined}
          redo={
            index < history.length - 1 ? () => setIndex(index + 1) : undefined
          }
        />
        <Preview
          scene={current.scene}
          stale={!!current.error}
          expanded={expanded}
          expand={() => setExpanded(!expanded)}
          stage={stage}
        />
      </div>
      {guide && <Reference close={() => showGuide(false)} />}
    </main>
  );
}
