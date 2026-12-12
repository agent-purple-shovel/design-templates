import React, { useRef, useState, useLayoutEffect } from "react";
import { CircleCheck, CircleAlert, CodeXml, Undo2, Redo2 } from "lucide-react";
import { limit } from "./language";

function syntax(line: string) {
  if (line.trimStart().startsWith("//"))
    return <span className="forge-comment">{line}</span>;
  const parts = line.split(/^(\s*\S+)(\s+)(.*)$/);
  if (parts.length === 1) return line;
  const [, key, space, arg] = parts;
  const hex = /^#[\da-f]{6}$/i.test(arg);
  return (
    <>
      <span className="forge-key">{key}</span>
      {space}
      <span
        className={
          hex
            ? "forge-hex"
            : key.trim() === "draw"
              ? "forge-mode"
              : "forge-number"
        }
      >
        {hex && /   $/.test(space) && (
          <svg width="12" height="12" aria-hidden="true">
            <rect
              x=".5"
              y=".5"
              width="11"
              height="11"
              rx="2.5"
              stroke="#ffffff44"
              fill={arg}
            />
          </svg>
        )}
        {arg}
      </span>
    </>
  );
}

type Props = {
  name: string;
  source: string;
  error?: { line: number; message: string };
  change: (source: string) => void;
  undo?: () => void;
  redo?: () => void;
};

export default function Editor({
  name,
  source,
  error,
  change,
  undo,
  redo,
}: Props) {
  const field = useRef<HTMLTextAreaElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const numbers = useRef<HTMLDivElement>(null);
  const previous = useRef(source);
  const [cursor, setCursor] = useState(0);
  const lines = source.split("\n");
  const before = source.slice(0, cursor).split("\n");
  function lineClass(line: number) {
    if (line === error?.line) return "forge-invalid";
    return line === before.length ? "forge-selected" : "";
  }
  const sync = () => {
    const el = field.current!;
    text.current!.scrollLeft = el.scrollLeft;
    text.current!.scrollTop = numbers.current!.scrollTop = el.scrollTop;
  };
  useLayoutEffect(() => {
    const el = field.current!;
    // Native input keeps its own caret. For history changes, return to the edit.
    if (previous.current !== source) {
      let at = 0;
      while (at < source.length && source[at] === previous.current[at]) at++;
      el.setSelectionRange(at, at);
      const row = source.slice(0, at).split("\n").length;
      const height = parseFloat(getComputedStyle(el).lineHeight);
      if (
        (row + 1) * height > el.scrollTop + el.clientHeight ||
        row * height < el.scrollTop
      ) {
        el.scrollTop = Math.max(0, (row - 3) * height);
      }
      if (row === 1) el.scrollLeft = 0;
      previous.current = source;
    } else if (document.activeElement !== el) {
      el.setSelectionRange(0, 0);
      el.scrollTop = el.scrollLeft = 0;
    }
    setCursor(el.selectionStart);
    sync();
  }, [source]);
  function jump(line: number) {
    const el = field.current!;
    const start =
      lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
    el.focus();
    el.setSelectionRange(start, start + lines[line - 1].length);
    el.scrollTop = (line - 2) * parseFloat(getComputedStyle(el).lineHeight);
  }
  return (
    <section className="forge-editor" aria-label="Editor">
      <div className="forge-bar">
        <span className="forge-file">
          <CodeXml size={18} />
          {name.toLowerCase().replaceAll(" ", "-")}.fg
        </span>
        <button
          aria-label="Undo"
          title="Undo (Ctrl/⌘ Z)"
          disabled={!undo}
          onClick={undo}
        >
          <Undo2 />
        </button>
        <button
          aria-label="Redo"
          title="Redo (Ctrl/⌘ Shift Z)"
          disabled={!redo}
          onClick={redo}
        >
          <Redo2 />
        </button>
      </div>
      <div className="forge-editor-body">
        <div className="forge-gutter" ref={numbers} aria-hidden="true">
          {lines.map((_, i) => (
            <div key={i} className={lineClass(i + 1)}>
              {i + 1}
            </div>
          ))}
        </div>
        <div className="forge-highlight" aria-hidden="true" ref={text}>
          {lines.map((line, i) => (
            <div key={i} className={lineClass(i + 1)}>
              {syntax(line)}
            </div>
          ))}
        </div>
        <textarea
          ref={field}
          wrap="off"
          aria-label="Drawing script"
          aria-invalid={!!error}
          maxLength={limit}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          autoCorrect="off"
          value={source}
          onSelect={(e) => setCursor(e.currentTarget.selectionStart)}
          onScroll={sync}
          onChange={(e) => {
            previous.current = e.target.value;
            change(e.target.value);
          }}
          onKeyDown={(e) => {
            if (
              (e.ctrlKey || e.metaKey) &&
              ["z", "y"].includes(e.key.toLowerCase())
            ) {
              e.preventDefault();
              if (e.shiftKey || e.key.toLowerCase() === "y") redo?.();
              else undo?.();
            }
          }}
        />
      </div>
      <div className="forge-status" role="status">
        {error ? (
          <button onClick={() => jump(error.line)} className="forge-error">
            <CircleAlert /> Line {error.line} · {error.message}
          </button>
        ) : (
          <>
            <span>
              <CircleCheck /> No errors
            </span>
            <span>
              Ln {before.length}, Col {before.at(-1)!.length + 1}
            </span>
          </>
        )}
      </div>
    </section>
  );
}
