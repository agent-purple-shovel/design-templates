import React, { useState, useRef, useEffect } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  ChartNoAxesColumn,
  Eye,
  Monitor,
  Plus,
  Redo2,
  Send,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Undo2,
  Users,
  X,
  GripVertical,
  ArrowLeft,
} from "lucide-react";
import {
  initial,
  previous,
  kinds,
  types,
  createBlock,
  move,
  validate,
  audiences,
  type Block,
  type Draft,
} from "./model";
import Paper from "./Paper";
import Report from "./Report";
import "./broadcast.css";

type Panel =
  "settings" | "block" | "add" | "review" | "preview" | "story" | "report";
function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="broadcast-dialog"
      aria-label={title}
      ref={ref}
      onCancel={close}
    >
      <div className="broadcast-dialoghead">
        <strong>{title}</strong>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export default function App() {
  const [draft, setDraft] = useState(initial);
  const [past, setPast] = useState<Draft[]>([]);
  const [future, setFuture] = useState<Draft[]>([]);
  const [panel, show] = useState<Panel | null>(null);
  const [editing, edit] = useState<Block>(initial.blocks[0]);
  const [position, setPosition] = useState(0);
  const [sent, setSent] = useState<Draft | null>(null);
  const [phone, setPhone] = useState(false);
  const [error, setError] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const serial = useRef(10);
  const { blocks, subject, preview, audience } = draft;
  const problem = validate(draft);
  const close = () => show(null);
  const selected = blocks.findIndex((b) => b.id === editing.id);
  const existing = selected !== -1;
  const sentCurrent = draft === sent;

  function change(patch: Partial<Draft>) {
    setPast([...past.slice(-99), draft]);
    setFuture([]);
    setDraft({ ...draft, ...patch });
  }
  function travel(undo: boolean) {
    const source = undo ? past : future;
    if (!source.length) return;
    setDraft(source[source.length - 1]);
    setPast(undo ? past.slice(0, -1) : [...past, draft]);
    setFuture(undo ? [...future, draft] : future.slice(0, -1));
  }
  function start(block: Block) {
    setPosition(blocks.indexOf(block));
    edit(block);
    show("block");
  }
  function reorder(from: number, to: number) {
    change({ blocks: move(blocks, from, to) });
  }
  function review() {
    setError(true);
    if (problem) {
      show("settings");
      return;
    }
    show("review");
  }
  const sizes = (
    <div className="broadcast-group">
      <button
        aria-label="Desktop"
        aria-pressed={!phone}
        onClick={() => setPhone(false)}
      >
        <Monitor />
      </button>
      <button
        aria-label="Phone"
        aria-pressed={phone}
        onClick={() => setPhone(true)}
      >
        <Smartphone />
      </button>
    </div>
  );
  const blank = editing.kind !== "Divider" && !editing.value.trim();
  const settings = (
    <>
      {error && problem && <p role="alert">{problem}</p>}
      <label>
        Subject line
        <input
          value={subject}
          maxLength={120}
          aria-invalid={error && !subject.trim()}
          onChange={(e) => change({ subject: e.target.value })}
        />
      </label>
      <label>
        Preview text
        <textarea
          rows={2}
          maxLength={160}
          value={preview}
          onChange={(e) => change({ preview: e.target.value })}
        />
      </label>
      <div className="broadcast-field">
        Audience
        <details
          className="broadcast-choice"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && e.currentTarget.open) {
              e.preventDefault();
              e.currentTarget.open = false;
              e.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>
            <Users />
            {audiences[audience].name}
            <span>{audiences[audience].size.toLocaleString("en-AU")}</span>
            <ChevronDown />
          </summary>
          <div>
            {audiences.map((a, i) => (
              <button
                key={a.name}
                aria-pressed={i === audience}
                onClick={(e) => {
                  const menu = e.currentTarget.closest("details")!;
                  menu.open = false;
                  menu.querySelector("summary")?.focus();
                  if (i !== audience) change({ audience: i });
                }}
              >
                {a.name}
                <span>{a.size.toLocaleString("en-AU")}</span>
                {i === audience && <Check />}
              </button>
            ))}
          </div>
        </details>
      </div>
      <div className="broadcast-section">
        <strong>Email blocks</strong>
        <span>{blocks.length}</span>
      </div>
      {blocks.map((block, i) => {
        const Icon = kinds[block.kind].icon;
        return (
          <div
            className="broadcast-row"
            key={block.id}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDragEnd={() => setDrag(null)}
            onDrop={(e) => {
              e.preventDefault();
              if (drag !== null && i !== drag) reorder(drag, i);
              setDrag(null);
            }}
          >
            <GripVertical />
            <button onClick={() => start(block)}>
              <Icon />
              {block.kind}
              <ChevronRight />
            </button>
          </div>
        );
      })}
      {!blocks.length && <p>No blocks yet. Start with a heading.</p>}
      <button className="broadcast-add" onClick={() => show("add")}>
        <Plus />
        Add block
      </button>
    </>
  );
  return (
    <div className="broadcast-app">
      <header className="broadcast-header">
        <strong>
          <svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true">
            <path
              d="M2 27A25 25 0 0 0 27 2M2 18A16 16 0 0 0 18 2"
              stroke="currentColor"
              strokeWidth="6"
              fill="none"
            />
            <circle cx="5" cy="5" r="4" />
          </svg>
          Broadcast
        </strong>
        <span className="broadcast-name">The Sunday Edit</span>
        <span className="broadcast-badge">
          {sentCurrent ? "Sent" : "Draft"}
        </span>
        <button
          className="broadcast-analytics"
          aria-label="Analytics"
          onClick={() => show("report")}
        >
          <ChartNoAxesColumn />
          <span>Analytics</span>
        </button>
        <button
          className="broadcast-preview"
          aria-label="Preview"
          onClick={() => show("preview")}
        >
          <Eye />
          <span>Preview</span>
        </button>
        <button
          className="broadcast-primary"
          disabled={sentCurrent}
          onClick={review}
        >
          <Send />
          {sentCurrent ? "Sent" : "Send"}
        </button>
      </header>
      <div className="broadcast-main">
        <main className="broadcast-canvas" data-phone={phone}>
          <div className="broadcast-tools">
            <div className="broadcast-group">
              <button
                aria-label="Undo"
                disabled={!past.length}
                onClick={() => travel(true)}
              >
                <Undo2 />
              </button>
              <button
                aria-label="Redo"
                disabled={!future.length}
                onClick={() => travel(false)}
              >
                <Redo2 />
              </button>
            </div>
            {sizes}
            <button
              className="broadcast-settings"
              onClick={() => show("settings")}
            >
              <SlidersHorizontal />
              Campaign
            </button>
          </div>
          {blocks.length ? (
            <Paper blocks={blocks} edit={start} open={() => show("story")} />
          ) : (
            <button className="broadcast-empty" onClick={() => show("add")}>
              <Plus />
              Add your first block
            </button>
          )}
          <button className="broadcast-mobile-add" onClick={() => show("add")}>
            <Plus />
            Add block
          </button>
        </main>
        <aside className="broadcast-inspector">
          <div className="broadcast-heading">
            <strong>Campaign</strong>
            <SlidersHorizontal />
          </div>
          {settings}
        </aside>
      </div>
      {panel === "settings" && (
        <Modal title="Campaign" close={close}>
          <section className="broadcast-form">
            {settings}
            <button className="broadcast-primary" onClick={close}>
              Done
            </button>
          </section>
        </Modal>
      )}
      {panel === "add" && (
        <Modal title="Add block" close={close}>
          <section className="broadcast-grid">
            {types.map((kind) => {
              const Icon = kinds[kind].icon;
              return (
                <button
                  key={kind}
                  onClick={() => start(createBlock(kind, serial.current++))}
                >
                  <Icon />
                  {kind}
                </button>
              );
            })}
          </section>
        </Modal>
      )}
      {panel === "block" && (
        <Modal
          title={(existing ? "Edit " : "Add ") + editing.kind}
          close={close}
        >
          <form
            className="broadcast-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (blank) return;
              if (
                existing &&
                position === selected &&
                editing === blocks[selected]
              )
                return close();
              change({
                blocks: existing
                  ? move(
                      blocks.map((b) => (b.id === editing.id ? editing : b)),
                      selected,
                      position,
                    )
                  : [...blocks, editing],
              });
              close();
            }}
          >
            {editing.kind !== "Divider" ? (
              <label>
                {kinds[editing.kind].hint}
                <textarea
                  value={editing.value}
                  autoFocus
                  rows={editing.kind === "Paragraph" ? 5 : 2}
                  maxLength={editing.kind === "Paragraph" ? 1200 : 120}
                  onChange={(e) => edit({ ...editing, value: e.target.value })}
                />
              </label>
            ) : (
              <span className="broadcast-rule" />
            )}
            {editing.kind === "Illustration" && (
              <button
                type="button"
                className="broadcast-outline"
                onClick={() => edit({ ...editing, variant: !editing.variant })}
              >
                Colour palette · {editing.variant ? "Sunset" : "Midday"}
                <Redo2 />
              </button>
            )}
            {editing.kind === "Button" && (
              <p>Opens the Amalfi Coast guide in preview.</p>
            )}
            {blank && <p role="alert">Enter some text to save this block.</p>}
            {existing && (
              <div className="broadcast-actions">
                <button
                  type="button"
                  disabled={position === 0}
                  onClick={() => setPosition(position - 1)}
                >
                  <ArrowUp />
                  Up
                </button>
                <span aria-live="polite">
                  {position + 1} / {blocks.length}
                </span>
                <button
                  type="button"
                  disabled={position === blocks.length - 1}
                  onClick={() => setPosition(position + 1)}
                >
                  <ArrowDown />
                  Down
                </button>
                <button
                  type="button"
                  aria-label="Delete block"
                  onClick={() => {
                    change({
                      blocks: blocks.filter((b) => b.id !== editing.id),
                    });
                    close();
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            )}
            <button className="broadcast-primary" disabled={blank}>
              {existing ? "Save block" : "Insert block"}
            </button>
          </form>
        </Modal>
      )}
      {panel === "preview" && (
        <Modal title="Preview" close={close}>
          <div className="broadcast-inbox">
            <div>
              <strong>{subject || "(No subject)"}</strong>
              <p>{preview}</p>
            </div>
            {sizes}
          </div>
          <div className="broadcast-reader" data-phone={phone}>
            {blocks.length ? (
              <Paper blocks={blocks} open={() => show("story")} />
            ) : (
              <p>No content to preview.</p>
            )}
          </div>
        </Modal>
      )}
      {panel === "story" && (
        <Modal title="Wayfarer" close={close}>
          <section className="broadcast-form">
            <h2>A day in Amalfi</h2>
            <strong>8 am · Atrani</strong>
            <p>
              Take the steps to the piazza for a warm sfogliatella and an
              espresso.
            </p>
            <strong>11 am · Castiglione</strong>
            <p>
              Follow the stairs down to the little pebble beach. Catch the sun
              before the cliffs shade the cove.
            </p>
            <strong>2 pm · Minori</strong>
            <p>
              Finish with fresh pasta and a slice of lemon cake beside the
              harbour.
            </p>
            <button
              className="broadcast-outline"
              onClick={() => show("preview")}
            >
              <ArrowLeft />
              Back to preview
            </button>
          </section>
        </Modal>
      )}
      {panel === "review" && (
        <Modal title="Review campaign" close={close}>
          <section className="broadcast-form">
            <h2>{subject}</h2>
            <strong>
              {audiences[audience].name} ·{" "}
              {audiences[audience].size.toLocaleString("en-AU")} recipients
            </strong>
            <p>This simulation shows sample results. No email will be sent.</p>
            <button
              className="broadcast-primary"
              onClick={() => {
                setSent(draft);
                setError(false);
                show("report");
              }}
            >
              <Send />
              Simulate send
            </button>
          </section>
        </Modal>
      )}
      {panel === "report" && (
        <Modal title="Analytics" close={close}>
          <Report campaign={sent ?? previous} sent={!!sent} />
        </Modal>
      )}
    </div>
  );
}
