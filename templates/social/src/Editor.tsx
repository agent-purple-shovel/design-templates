import React, { useLayoutEffect, useRef, useState } from "react";
import {
  X,
  Check,
  Heart,
  MessageCircle,
  Send,
  Music2,
  ThumbsUp,
  Repeat2,
} from "lucide-react";
import { channels, clock, media, now, stamp, today, type Post } from "./model";
import { Art, Network } from "./Art";

function Preview({ post }: { post: Post }) {
  const { channel, art, caption } = post;
  const portrait = channel === "TikTok";
  const above = channel === "X" || channel === "Facebook";
  const text = <p>{caption || "Your caption"}</p>;
  return (
    <section className="social-preview" aria-label={channel + " preview"}>
      <h3>{channel} preview</h3>
      <article className={"social-" + channel}>
        <div className="social-user">
          <span className="social-avatar">Pp</span>
          {above ? "Pip Pop" : "@pippop"}
        </div>
        {above && text}
        <Art art={art} />
        <div className="social-actions">
          {channel === "Facebook" ? <ThumbsUp /> : <Heart />}
          <MessageCircle />
          {channel === "X" ? <Repeat2 /> : <Send />}
          {portrait && <Music2 />}
        </div>
        {!above && text}
      </article>
    </section>
  );
}
export default function Editor({
  post,
  save,
  close,
}: {
  post: Post;
  save: (p: Post) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState(post);
  const { channel, caption, art, date, time } = item;
  const published = post.status === "Published";
  const action =
    post.status === "Scheduled"
      ? post.date !== date || post.time !== time
        ? "Reschedule"
        : "Save changes"
      : "Schedule";
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  function update(change: Partial<Post>) {
    setItem({ ...item, ...change });
  }
  const limit = { Instagram: 2200, TikTok: 4000, Facebook: 63206, X: 280 }[
    channel
  ];
  const count = Array.from(caption).length;
  const invalid = !caption.trim() || count > limit;
  const incomplete =
    !date ||
    date.length !== 10 ||
    date < "1000-01-01" ||
    date > "9999-12-20" ||
    !time;
  const warning = incomplete
    ? "Choose a valid date and time."
    : date + time <= today + now
      ? "Choose a future time to schedule."
      : "";
  return (
    <dialog
      aria-label="Post editor"
      className="social-editor"
      ref={dialog}
      onCancel={close}
    >
      <div className="social-editorhead">
        <h2>
          {published ? "Published post" : post.id ? "Edit post" : "Create post"}
        </h2>
        <button aria-label="Close editor" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="social-body">
        {published ? (
          <div>
            <strong>
              {stamp(date, { dateStyle: "long" })} at {clock(time)}
            </strong>
            <p>Published in simulation. This post is read-only.</p>
          </div>
        ) : (
          <div className="social-fields">
            <strong>Channel</strong>
            <div className="social-channels">
              {channels.map((c) => (
                <button
                  key={c}
                  aria-label={c}
                  title={c}
                  aria-pressed={channel === c}
                  onClick={() => update({ channel: c })}
                >
                  <Network channel={c} />
                </button>
              ))}
            </div>
            <label>
              Caption{" "}
              <span className={count > limit ? "social-error" : ""}>
                {count} / {limit}
              </span>
              <textarea
                aria-label="Caption"
                placeholder="Write a caption…"
                value={caption}
                onChange={(e) => update({ caption: e.target.value })}
              />
            </label>
            {count > limit && (
              <p role="alert" className="social-error">
                Remove {count - limit} character{count - limit === 1 ? "" : "s"}{" "}
                for {channel}.
              </p>
            )}
            <strong>Media · {media[art]}</strong>
            <div className="social-media">
              {media.map((name, i) => (
                <button
                  key={i}
                  title={name}
                  aria-label={name}
                  aria-pressed={art === i}
                  onClick={() => update({ art: i })}
                >
                  <Art art={i} />
                  {art === i && <Check size={16} />}
                </button>
              ))}
            </div>
            <div className="social-when">
              <label>
                Date
                <input
                  aria-label="Date"
                  type="date"
                  value={date}
                  onChange={(e) => update({ date: e.target.value })}
                />
              </label>
              <label>
                Time
                <input
                  aria-label="Time"
                  type="time"
                  value={time}
                  onChange={(e) => update({ time: e.target.value })}
                />
              </label>
            </div>
            {warning && (
              <p role="alert" className="social-error">
                {warning}
              </p>
            )}
            <small>
              Demo clock · {stamp(today, { dateStyle: "medium" })}, {clock(now)}
              . Channel limits and publishing are simulated.
            </small>
          </div>
        )}
        <Preview post={item} />
      </div>
      {!published && (
        <div className="social-foot">
          <button
            disabled={incomplete}
            onClick={() => save({ ...item, status: "Draft" })}
          >
            Save draft
          </button>
          <button
            disabled={invalid}
            onClick={() =>
              save({ ...item, date: today, time: now, status: "Published" })
            }
          >
            Publish now
          </button>
          <button
            className="social-primary"
            disabled={invalid || !!warning}
            onClick={() => save({ ...item, status: "Scheduled" })}
          >
            {action}
          </button>
        </div>
      )}
    </dialog>
  );
}
