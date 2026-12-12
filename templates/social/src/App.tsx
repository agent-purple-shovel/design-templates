import React, { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Clock3,
  FilePenLine,
  Grid2x2,
  List,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  channels,
  clock,
  initial,
  monday,
  shift,
  stamp,
  today,
  type Post,
} from "./model";
import { Art, Network, Flower } from "./Art";
import Editor from "./Editor";
import "./social.css";

function Card({ post, open }: { post: Post; open: () => void }) {
  const { caption, art, status, channel, time, date } = post;
  const Icon =
    status === "Published" ? Check : status === "Draft" ? CircleDashed : Clock3;
  return (
    <button
      className="social-card"
      onClick={open}
      aria-label={`${channel}, ${stamp(date)} at ${clock(time)}, ${status}: ${caption}`}
    >
      <span className="social-meta">
        <Network channel={channel} />
        {clock(time)}
      </span>
      <Art art={art} />
      <span className={"social-state social-" + status}>
        <Icon size={14} strokeWidth={2.4} />
        {status}
      </span>
      <span className="social-caption">{caption || "Untitled draft"}</span>
    </button>
  );
}
const tabs = ["Calendar", "Drafts", "Published"] as const;
type Tab = (typeof tabs)[number];
type View = { tab: Tab; day: string; filter: string };
const start: View = { tab: "Calendar", day: today, filter: "All channels" };
export default function App() {
  const [posts, setPosts] = useState(initial);
  const [view, setView] = useState(start);
  const [list, setList] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [undo, setUndo] = useState<{
    posts: Post[];
    view: View;
    message: string;
  } | null>(null);
  const { day, filter, tab } = view;
  const week = monday(day);
  const dates = Array.from({ length: 7 }, (_, i) => shift(week, i));
  const calendar = tab === "Calendar";
  const visible = posts
    .filter(
      (p) =>
        (filter === start.filter || p.channel === filter) &&
        (calendar
          ? dates.includes(p.date)
          : p.status === (tab === "Drafts" ? "Draft" : "Published")),
    )
    .sort(
      (a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time) *
        (tab === "Published" ? -1 : 1),
    );
  const groups = calendar
    ? dates
    : Array.from(new Set(visible.map((p) => p.date)));
  const draftCount = posts.filter((p) => p.status === "Draft").length;
  function create(date: string) {
    setEditing({
      id: 0,
      caption: "",
      channel: channels.find((c) => c === filter) ?? "Instagram",
      date: date < today ? today : date,
      time: "12:00",
      art: 0,
      status: "Draft",
    });
  }
  function save(next: Post) {
    const message =
      next.status === "Published"
        ? "Published in simulation"
        : next.status === "Draft"
          ? "Draft saved"
          : "Scheduled for " + stamp(next.date) + " at " + clock(next.time);
    setUndo({ posts, view, message });
    setPosts(
      next.id
        ? posts.map((p) => (p.id === next.id ? next : p))
        : [...posts, { ...next, id: posts.length + 1 }],
    );
    setView({
      day: next.date,
      filter: filter === next.channel ? filter : start.filter,
      tab: next.status === "Draft" ? "Drafts" : "Calendar",
    });
    setEditing(null);
  }
  const year = { year: "numeric", month: "long" } as const;
  return (
    <div className="social-root">
      <header className="social-head">
        <div className="social-wrap">
          <div className="social-brand">
            <Flower />
            Social
          </div>
          <nav aria-label="Content">
            {tabs.map((name, i) => {
              const Icon = [CalendarDays, FilePenLine, Check][i];
              return (
                <button
                  key={name}
                  aria-pressed={tab === name}
                  onClick={() => setView({ ...view, tab: name })}
                >
                  <Icon size={17} />
                  {name}
                  {i === 1 && <span>{draftCount}</span>}
                </button>
              );
            })}
          </nav>
          <div className="social-account">
            <span className="social-avatar">Pp</span>
            <strong>Pip Pop</strong>
          </div>
        </div>
      </header>
      <main className="social-wrap">
        <div className="social-title">
          <h1>
            {calendar ? "Content calendar" : tab}
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30">
              <path
                d="M5 13L8 3M12 17L23 7M16 24L27 22"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </h1>
          <button
            className="social-primary"
            onClick={() => create(calendar ? day : today)}
          >
            <Plus size={19} />
            Create post
          </button>
        </div>
        <div className="social-tools">
          {calendar && (
            <div className="social-dates">
              <button onClick={() => setView({ ...view, day: today })}>
                Today
              </button>
              <button
                aria-label="Previous week"
                onClick={() => setView({ ...view, day: shift(day, -7) })}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next week"
                disabled={week >= "9999-12-13"}
                onClick={() => setView({ ...view, day: shift(day, 7) })}
              >
                <ChevronRight size={18} />
              </button>
              <h2>
                {stamp(week, { month: "long" }) !==
                stamp(dates[6], { month: "long" })
                  ? stamp(week, { month: "short" }) +
                    " – " +
                    stamp(dates[6], { ...year, month: "short" })
                  : stamp(day, year)}
              </h2>
            </div>
          )}
          <label className="social-filter">
            <SlidersHorizontal size={16} />
            {filter}
            <ChevronDown size={15} />
            <select
              aria-label="Filter by channel"
              value={filter}
              onChange={(e) => setView({ ...view, filter: e.target.value })}
            >
              {[start.filter, ...channels].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {calendar && (
            <div className="social-toggle">
              {[Grid2x2, List].map((Icon, i) => (
                <button
                  key={i}
                  aria-pressed={list === !!i}
                  onClick={() => setList(!!i)}
                >
                  <Icon size={16} />
                  {i ? "List" : "Week"}
                </button>
              ))}
            </div>
          )}
        </div>
        {undo && (
          <div role="status" className="social-notice">
            {undo.message}
            <button
              onClick={() => {
                setPosts(undo.posts);
                setView(undo.view);
                setUndo(null);
              }}
            >
              Undo
            </button>
            <button aria-label="Dismiss" onClick={() => setUndo(null)}>
              <X size={16} />
            </button>
          </div>
        )}
        {calendar && !list && (
          <div className="social-strip">
            {dates.map((d) => (
              <button
                key={d}
                aria-pressed={day === d}
                data-posts={visible.some((p) => p.date === d)}
                onClick={() => setView({ ...view, day: d })}
              >
                {stamp(d, { weekday: "short" })}
                <b>{Number(d.slice(-2))}</b>
              </button>
            ))}
          </div>
        )}
        <div
          className={
            calendar && !list && visible.length ? "social-week" : "social-list"
          }
        >
          {groups.map((date) => {
            const items = visible.filter((p) => p.date === date);
            if (!visible.length || (!items.length && (list || !calendar)))
              return null;
            return (
              <section
                key={date}
                className={
                  "social-day" +
                  (date === today ? " social-today" : "") +
                  (date === day ? " social-selected" : "")
                }
              >
                <div className="social-dayhead">
                  <h3>
                    <span className="social-long">
                      {stamp(date, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>
                    <span>{stamp(date, { weekday: "short" })}</span>
                    <b>{Number(date.slice(-2))}</b>
                    {(!calendar || list) &&
                      stamp(date, { month: "short", year: "numeric" })}
                  </h3>
                  {calendar && date >= today && (
                    <button
                      aria-label={"Create post for " + stamp(date)}
                      onClick={() => create(date)}
                    >
                      <Plus size={17} />
                      <span className="social-long">Add post</span>
                    </button>
                  )}
                </div>
                {items.map((post) => (
                  <Card
                    key={post.id}
                    post={post}
                    open={() => setEditing(post)}
                  />
                ))}
                {!items.length && <p className="social-gap">No posts</p>}
              </section>
            );
          })}
        </div>
        {!visible.length && (
          <div className="social-empty">
            <CalendarDays />
            No {filter === start.filter ? "" : filter} posts{" "}
            {calendar ? "this week" : "here"}
            <button onClick={() => setView(start)}>Show current week</button>
          </div>
        )}
      </main>
      {editing && (
        <Editor post={editing} save={save} close={() => setEditing(null)} />
      )}
    </div>
  );
}
