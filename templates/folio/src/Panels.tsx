import React, { useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  FileText,
  Link2,
  RotateCcw,
  Search,
  Send,
} from "lucide-react";
import {
  author,
  initial,
  parts,
  plain,
  target,
  type Page,
  type Thread,
} from "./pages";

export function Finder({
  pages,
  go,
}: {
  pages: Page[];
  go: (index: number) => void;
}) {
  const [term, setTerm] = useState("");
  const query = term.trim().toLowerCase();
  const results = pages.flatMap(({ title, history }, index) => {
    const body = plain(history[0].body).replace(/\s+/g, " ");
    const pos = body.toLowerCase().indexOf(query);
    const start = Math.max(0, pos - 30);
    return pos < 0 && !title.toLowerCase().includes(query)
      ? []
      : [
          {
            index,
            title,
            excerpt: (start ? "…" : "") + body.slice(start, start + 100) + "…",
          },
        ];
  });
  return (
    <>
      <label className="folio-find">
        <Search />
        <input
          autoFocus
          type="search"
          placeholder="Search titles and text…"
          aria-label="Search pages"
          value={term}
          onInput={(e) => setTerm(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              results.length
            ) {
              e.preventDefault();
              go(results[0].index);
            }
          }}
        />
      </label>
      {results.length ? (
        results.map((r) => (
          <button
            className="folio-result"
            key={r.title}
            onClick={() => go(r.index)}
          >
            <FileText />
            <span>
              {r.title}
              <small>{r.excerpt}</small>
            </span>
            <ChevronRight />
          </button>
        ))
      ) : (
        <p role="status">
          No pages found. Try a place, a title or a shorter phrase.
        </p>
      )}
    </>
  );
}

export function Editor({
  page,
  save,
  close,
}: {
  page: Page;
  save: (body: string) => void;
  close: () => void;
}) {
  const original = page.history[0].body;
  const [body, setBody] = useState(original);
  const [list, setList] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const tokens = parts(body);
  const incomplete = tokens.some(
    (t, i) => i % 2 === 0 && (t.includes("[[") || t.includes("]]")),
  );
  const broken = tokens.find((token, i) => i % 2 === 1 && target(token) < 0);
  function insert(title: string) {
    const field = input.current!;
    const text = "[[" + title + "]]";
    field.setRangeText(text, field.selectionStart, field.selectionEnd, "end");
    setBody(field.value);
    field.focus();
    setList(false);
  }
  return (
    <>
      <div className="folio-row">
        <button
          className="folio-btn"
          aria-expanded={list}
          onClick={() => setList(!list)}
        >
          <Link2 />
          Insert link
        </button>
        <small>Use ## for headings</small>
      </div>
      {list && (
        <div className="folio-options">
          {initial
            .filter((p) => p.title !== page.title)
            .map((p) => (
              <button key={p.title} onClick={() => insert(p.title)}>
                {p.title}
              </button>
            ))}
        </div>
      )}
      <textarea
        autoFocus
        aria-label="Page text"
        className="folio-edit"
        ref={input}
        value={body}
        onInput={(e) => setBody(e.currentTarget.value)}
      />
      {!body.trim() ? (
        <p role="alert">Add some text before saving.</p>
      ) : incomplete ? (
        <p role="alert">Complete the link using [[Page title]].</p>
      ) : broken ? (
        <p role="alert">
          Unknown page {broken}. Choose a page from Insert link.
        </p>
      ) : null}
      <div className="folio-actions">
        <button className="folio-btn" onClick={close}>
          Cancel
        </button>
        <button
          className="folio-btn folio-dark"
          disabled={
            !body.trim() || body.trim() === original || !!broken || incomplete
          }
          onClick={() => save(body.trim())}
        >
          Save changes
        </button>
      </div>
    </>
  );
}

export function History({
  page,
  restore,
}: {
  page: Page;
  restore: (body: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const version = page.history[index];
  return (
    <>
      <div className="folio-options">
        {page.history.map((v, i) => (
          <button
            aria-pressed={i === index}
            key={page.history.length - i}
            onClick={() => setIndex(i)}
          >
            {i === index && <Check />}Version {page.history.length - i}
            {!i ? " · Current" : ""}
            <small>
              {v.by} · {v.when}
            </small>
          </button>
        ))}
      </div>
      <div className="folio-preview">{plain(version.body)}</div>
      {page.history.length === 1 ? (
        <small>Save an edit to create a new version.</small>
      ) : (
        <div className="folio-actions">
          <button
            className="folio-btn folio-dark"
            disabled={version.body === page.history[0].body}
            onClick={() => restore(version.body)}
          >
            <RotateCcw />
            Restore version
          </button>
        </div>
      )}
    </>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="folio-avatar">
      {name
        .split(" ")
        .map((n) => n[0])
        .join("")}
    </span>
  );
}

export function Discussion({
  page,
  selected,
  quote,
  update,
}: {
  page: Page;
  selected: number;
  quote: string;
  update: (threads: Thread[]) => void;
}) {
  const [active, setActive] = useState(selected);
  const [anchor, setAnchor] = useState(quote);
  const [message, setMessage] = useState("");
  const thread = page.threads[active];
  function change(patch: Partial<Thread>) {
    update(page.threads.map((t, i) => (active === i ? { ...t, ...patch } : t)));
  }
  function post() {
    if (!message.trim()) return;
    if (thread) change({ messages: [...thread.messages, message.trim()] });
    else {
      setActive(page.threads.length);
      update([...page.threads, { quote: anchor, messages: [message.trim()] }]);
    }
    setMessage("");
  }
  return (
    <>
      {!thread && anchor && <blockquote>{anchor}</blockquote>}
      {page.threads.map((t, i) => (
        <section key={i} className="folio-thread">
          <button
            className="folio-row"
            aria-expanded={active === i}
            onClick={() => {
              setAnchor("");
              setActive(active === i ? -1 : i);
              setMessage("");
            }}
          >
            <span>{t.quote || "Page comment"}</span>
            <small>
              {t.resolved
                ? "Resolved"
                : t.messages.length +
                  " " +
                  (t.messages.length === 1 ? "comment" : "comments")}
            </small>
          </button>
          {active === i ? (
            <>
              {t.quote && !plain(page.history[0].body).includes(t.quote) && (
                <small>Passage from an earlier version</small>
              )}
              {t.messages.map((m, j) => {
                const name = j === 0 && t.author ? t.author : author;
                return (
                  <div key={j} className="folio-message">
                    <Avatar name={name} />
                    <div>
                      <strong>{name}</strong>
                      <p>{m}</p>
                    </div>
                  </div>
                );
              })}
              <div className="folio-actions">
                <button
                  className="folio-btn"
                  onClick={() => change({ resolved: !t.resolved })}
                >
                  {t.resolved ? (
                    <>
                      <RotateCcw />
                      Reopen
                    </>
                  ) : (
                    <>
                      <Check />
                      Resolve
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <small>{t.messages[0]}</small>
          )}
        </section>
      ))}
      {thread && (
        <button
          className="folio-link"
          onClick={() => {
            setAnchor("");
            setActive(-1);
            setMessage("");
          }}
        >
          New comment
        </button>
      )}
      {!thread?.resolved && (
        <>
          <textarea
            aria-label="Comment"
            placeholder={thread ? "Write a reply…" : "Add a comment…"}
            value={message}
            onInput={(e) => setMessage(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) post();
            }}
          />
          <div className="folio-actions">
            <button
              className="folio-btn folio-dark"
              disabled={!message.trim()}
              onClick={post}
            >
              <Send />
              {thread ? "Reply" : "Post comment"}
            </button>
          </div>
        </>
      )}
    </>
  );
}
