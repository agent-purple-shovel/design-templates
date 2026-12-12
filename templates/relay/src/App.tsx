import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Inbox,
  MapPin,
  MessageCircle,
  PanelRight,
  RotateCcw,
  Search,
  SendHorizontal,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { Avatar, Mark, Product } from "./Art";
import { customers, initialTickets, type Ticket } from "./data";
import "./relay.css";

const folders = { Inbox, Starred: Star, Resolved: CircleCheck };
type Folder = keyof typeof folders;
function belongs(ticket: Ticket, folder: Folder) {
  return folder === "Starred"
    ? ticket.starred
    : folder === "Resolved"
      ? ticket.resolved
      : !ticket.resolved;
}

export default function App() {
  const [tickets, setTickets] = useState(initialTickets);
  const [folder, setFolder] = useState<Folder>("Inbox");
  const [query, setQuery] = useState("");
  const [unread, setUnread] = useState(false);
  const [current, setCurrent] = useState<number | null>(0);
  const [page, setPage] = useState<"list" | "thread" | "profile">("thread");
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const profileHeading = useRef<HTMLHeadingElement>(null);
  const ticket = current === null ? null : tickets[current];
  const customer = ticket && customers[ticket.id];

  function update(id: number, changes: Partial<Ticket>) {
    setTickets((items) =>
      items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }
  function show(next: typeof page) {
    setPage(next);
    requestAnimationFrame(() => {
      const target =
        next === "list"
          ? listHeading
          : next === "profile"
            ? profileHeading
            : heading;
      target.current?.focus();
    });
  }
  function switchFolder(next: Folder) {
    setQuery("");
    setUnread(false);
    setFolder(next);
    setCurrent(tickets.find((t) => belongs(t, next) && !t.unread)?.id ?? null);
    show("list");
  }
  const queue = tickets.filter((t) => belongs(t, folder));
  const visible = queue.filter(({ id, unread: isNew }) => {
    const c = customers[id];
    return (
      (!unread || isNew) &&
      [
        c.name,
        c.subject,
        "#" + c.order,
        c.product,
        ...[...c.messages, ...tickets[id].sent].map((m) => m.text),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  function toggleStatus(t: Ticket) {
    update(t.id, { resolved: !t.resolved, unread: false });
    setNotice(t.resolved ? "Conversation reopened" : "Conversation resolved");
  }
  return (
    <main className="relay-app" data-page={page}>
      <header className="relay-top">
        <div className="relay-brand">
          <Mark />
          Relay
        </div>
        <nav aria-label="Mailboxes">
          {(Object.keys(folders) as Folder[]).map((name) => {
            const Icon = folders[name];
            return (
              <button
                key={name}
                aria-pressed={folder === name}
                onClick={() => switchFolder(name)}
              >
                <Icon size={18} />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="relay-agent">
          <Avatar id={8} size={33} />
          Mia Chen
        </div>
      </header>
      <div className="relay-work">
        <section className="relay-list" aria-label="Conversation list">
          <div className="relay-listTitle">
            <h1 ref={listHeading} tabIndex={-1}>
              {folder}
            </h1>
            <span>{visible.length}</span>
            {folder !== "Resolved" && (
              <button
                className="relay-icon"
                title="Unread only"
                aria-label="Unread only"
                aria-pressed={unread}
                onClick={() => setUnread(!unread)}
              >
                <SlidersHorizontal size={18} />
              </button>
            )}
          </div>
          <label className="relay-search">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search conversations"
              placeholder="Search conversations"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {unread && (
            <button className="relay-clear" onClick={() => setUnread(false)}>
              Unread only <X size={14} />
            </button>
          )}
          <div className="relay-rows">
            {visible.map(({ id, starred, unread: dot, sent, resolved }) => {
              const c = customers[id];
              const last = sent.at(-1);
              return (
                <button
                  className="relay-row"
                  key={id}
                  aria-current={current === id}
                  onClick={() => {
                    setCurrent(id);
                    update(id, { unread: false });
                    show("thread");
                  }}
                >
                  <Avatar id={id} />
                  <span className="relay-summary">
                    <span className="relay-line">
                      <strong>{c.name}</strong>
                      {starred && (
                        <Star
                          size={14}
                          fill="currentColor"
                          className="relay-gold"
                          aria-label="Starred"
                        />
                      )}
                      <time>{last?.time ?? c.messages.at(-1)?.time}</time>
                    </span>
                    <span className="relay-line">
                      <b>{c.subject}</b>
                      {dot && (
                        <span className="relay-dot" aria-label="Unread" />
                      )}
                      {resolved && (
                        <CheckCheck size={16} aria-label="Resolved" />
                      )}
                    </span>
                    <span className="relay-preview">
                      {last ? "You: " + last.text : c.messages.at(-1)?.text}
                    </span>
                  </span>
                </button>
              );
            })}
            {!visible.length && (
              <div className="relay-empty">
                <Inbox />{" "}
                {query || unread
                  ? "No matching conversations"
                  : folder === "Starred"
                    ? "Star a conversation to find it here."
                    : folder === "Inbox"
                      ? "You’re all caught up."
                      : "No resolved conversations yet."}
                {(query || unread) && (
                  <button
                    onClick={() => {
                      setQuery("");
                      setUnread(false);
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
        {ticket && customer ? (
          <>
            <section className="relay-thread" aria-label="Conversation">
              <header className="relay-head">
                <button
                  className="relay-back relay-icon"
                  aria-label="Back to list"
                  onClick={() => show("list")}
                >
                  <ArrowLeft size={20} />
                </button>
                <h2 tabIndex={-1} ref={heading}>
                  {customer.subject}
                </h2>
                <button
                  className="relay-icon relay-star"
                  aria-label="Star conversation"
                  title="Star conversation"
                  aria-pressed={ticket.starred}
                  onClick={() =>
                    update(ticket.id, { starred: !ticket.starred })
                  }
                >
                  <Star
                    size={19}
                    fill={ticket.starred ? "currentColor" : "none"}
                  />
                </button>
                <button
                  className="relay-resolve"
                  onClick={() => toggleStatus(ticket)}
                >
                  {ticket.resolved ? (
                    <>
                      <RotateCcw size={16} />
                      Reopen
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      Resolve
                    </>
                  )}
                </button>
                <button
                  className="relay-profileButton relay-icon"
                  aria-label="View customer details"
                  onClick={() => show("profile")}
                >
                  <PanelRight size={19} />
                </button>
              </header>
              <Conversation
                key={ticket.id}
                ticket={ticket}
                update={(changes) => update(ticket.id, changes)}
                announce={setNotice}
              />
            </section>
            <aside className="relay-profile" key={"profile" + ticket.id}>
              <header>
                <h2 ref={profileHeading} tabIndex={-1}>
                  Customer details
                </h2>
                <button
                  className="relay-profileButton relay-icon"
                  aria-label="Back to conversation"
                  onClick={() => show("thread")}
                >
                  <X size={20} />
                </button>
              </header>
              <div className="relay-person">
                <Avatar id={ticket.id} size={78} />
                <h3>{customer.name}</h3>
                <p>
                  {customer.name
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(" ", ".")}
                  @example.com
                </p>
              </div>
              <div className="relay-meta">
                <MapPin size={16} />
                {customer.city}, Australia
              </div>
              <div className="relay-meta">
                <UserRound size={16} />
                Customer since {customer.since}
              </div>
              <div className="relay-section">
                <h3>Latest order</h3>
                <details open>
                  <summary>
                    #{customer.order}
                    <span className="relay-status">{customer.status}</span>
                    <ChevronDown size={15} />
                  </summary>
                  <div className="relay-product">
                    <Product speaker={customer.product.startsWith("Pocket")} />
                    <div>
                      <b>{customer.product}</b>
                      <p>{customer.variant}</p>${customer.price}.00
                    </div>
                  </div>
                </details>
              </div>
              <div className="relay-section">
                <h3>Past conversations</h3>
                {customer.history.map(([subject, date, body]) => (
                  <details key={subject}>
                    <summary>
                      <MessageCircle size={16} />
                      <span>
                        {subject}
                        <small>{date} · Resolved</small>
                      </span>
                      <ChevronRight size={15} />
                    </summary>
                    <p>{body}</p>
                  </details>
                ))}
                {!customer.history.length && <p>No previous conversations</p>}
              </div>
            </aside>
          </>
        ) : (
          <div className="relay-empty">Select a conversation to read it.</div>
        )}
      </div>
      <span className="relay-sr" role="status">
        {notice}
      </span>
    </main>
  );
}

function Conversation({
  ticket,
  update,
  announce,
}: {
  ticket: Ticket;
  update: (changes: Partial<Ticket>) => void;
  announce: (text: string) => void;
}) {
  const { id, draft, sent, resolved } = ticket;
  const customer = customers[id];
  const messages = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const log = messages.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [sent.length, resolved]);
  function send() {
    if (!draft.trim() || resolved) return;

    const time = "Now";
    update({
      sent: [...sent, { text: draft.trim(), time }],
      draft: "",
      unread: false,
    });
    announce("Reply sent locally");
    input.current?.focus();
  }
  const timeline = [
    ...customer.messages,
    ...sent.map((message) => ({ ...message, mine: true })),
  ];
  return (
    <>
      <div
        className="relay-log"
        tabIndex={0}
        aria-label="Messages"
        ref={messages}
      >
        <div className="relay-day">Today</div>
        {timeline.map(({ mine, time, text }, index) => (
          <div
            key={index}
            className={mine ? "relay-message relay-mine" : "relay-message"}
          >
            <Avatar id={mine ? 8 : id} size={35} />
            <div className="relay-content">
              <div className="relay-by">
                <b>{mine ? "You" : customer.name.split(" ")[0]}</b>
                <time>{time}</time>
                {mine && <CheckCheck size={15} />}
              </div>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      {resolved ? (
        <div className="relay-done">
          <CircleCheck size={18} />
          Conversation resolved
        </div>
      ) : (
        <form
          className="relay-compose"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          {!sent.length && (
            <div className="relay-suggestion">
              <Sparkles size={16} />
              {draft === customer.suggestion ? "Suggested reply" : "Your reply"}
              {draft === customer.suggestion ? (
                <button
                  aria-label="Dismiss suggestion"
                  onClick={() => {
                    update({ draft: "" });
                    input.current?.focus();
                  }}
                  type="button"
                >
                  <X size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    update({ draft: customer.suggestion });
                    input.current?.focus();
                  }}
                >
                  Restore suggestion
                </button>
              )}
            </div>
          )}
          <textarea
            rows={3}
            aria-label="Reply"
            value={draft}
            placeholder={"Reply to " + customer.name.split(" ")[0] + "…"}
            onChange={(e) => update({ draft: e.target.value })}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.ctrlKey || e.metaKey) &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send();
              }
            }}
          />
          <footer>
            <span>
              {sent.length
                ? "Sent locally · No email sent"
                : "Local preview only"}
            </span>
            <button
              className="relay-send"
              disabled={!draft.trim()}
              type="submit"
              title="Send locally (Ctrl or ⌘ + Enter)"
            >
              Send reply <SendHorizontal size={16} />
            </button>
          </footer>
        </form>
      )}
    </>
  );
}
