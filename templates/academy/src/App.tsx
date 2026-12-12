import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListVideo,
  AudioLines,
  RotateCcw,
  GraduationCap,
  NotebookPen,
} from "lucide-react";
import { clock, colours, lessons, questions, type Shade } from "./course";
import { Thumb } from "./Art";
import Player from "./Player";
import "./academy.css";

const titles = [...lessons.map((l) => l.title), "Colour quiz"];
const quiz = lessons.length;
const tabs = ["Overview", "Exercise", "Notes"];
function Avatar() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#ffbc48" />
      <path fill="#212337" d="M9 28Q8 5 20 5Q31 5 32 28Z" />
      <path
        fill="#f68c55"
        d="M14 15Q24 13 23 9L28 15V20Q28 25 24 26V33H15L17 23Z"
      />
      <path
        fill="#2848ac"
        d="M5 33Q8 28 16 27Q20 34 24 27L30 29L35 33Q20 47 5 33"
      />
      <path stroke="#201e28" strokeWidth="1.6" d="M19 17v2m6-2v2m-4 4h3" />
    </svg>
  );
}
function Brand() {
  return (
    <div className="academy-brand">
      <svg
        width="37"
        height="38"
        viewBox="0 0 40 40"
        aria-hidden="true"
        fill="currentColor"
      >
        <path d="M1 32L17 5H25L9 32ZM12 32L26 9L30 16L21 32ZM24 32L32 19L40 32Z" />
      </svg>
      Academy
    </div>
  );
}
type Attempt = { step: number; score: number; answer: string };
const start = { step: 0, score: 0, answer: "" };
function Quiz({
  attempt,
  update,
  back,
}: {
  attempt: Attempt;
  update: (a: Attempt) => void;
  back: () => void;
}) {
  const { step, score, answer } = attempt;
  const question = questions[step];
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>(answer ? ".academy-primary" : "h2")
      ?.focus({ preventScroll: true });
  }, [step, answer]);
  return (
    <section ref={panel} className="academy-quiz" aria-label="Colour quiz">
      <GraduationCap size={42} />
      {question ? (
        <>
          <strong>
            Question {step + 1} of {questions.length}
          </strong>
          <h2 tabIndex={-1}>{question.prompt}</h2>
          <div>
            {question.choices.map((c) => (
              <button
                key={c}
                aria-pressed={answer === c}
                disabled={!!answer}
                onClick={() => update({ ...attempt, answer: c })}
              >
                {c}
              </button>
            ))}
          </div>
          {answer && (
            <>
              <p role="status">
                {answer === question.answer ? "Correct!" : "Almost."}{" "}
                {question.why}
              </p>
              <button
                className="academy-primary"
                aria-label={
                  step === questions.length - 1
                    ? "See results"
                    : "Next question"
                }
                onClick={() =>
                  update({
                    step: step + 1,
                    score: score + Number(answer === question.answer),
                    answer: "",
                  })
                }
              >
                {step === questions.length - 1
                  ? "See results"
                  : "Next question"}
                <ArrowRight />
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <strong>Quiz result</strong>
          <h2 tabIndex={-1} role="status">
            {score} out of {questions.length}
          </h2>
          <p>
            {score === questions.length
              ? "Perfect score. You’ve mastered the colour quiz."
              : "Review the lessons or try again for full marks."}
          </p>
          <button className="academy-primary" onClick={() => update(start)}>
            <RotateCcw />
            Retry quiz
          </button>
        </>
      )}
      <button onClick={back}>
        <ArrowLeft />
        Back to lessons
      </button>
    </section>
  );
}
export default function App() {
  const [index, setIndex] = useState(2);
  const [positions, setPositions] = useState<number[]>(
    lessons.map((_, i) => (i === 2 ? 6 : 0)),
  );
  const [done, setDone] = useState([0, 1]);
  const [saved, setSaved] = useState<number[]>([]);
  const [filter, setFilter] = useState(false);
  const [tab, setTab] = useState("Overview");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [attempt, setAttempt] = useState(start);
  const [choice, setChoice] = useState<Shade>();
  const contents = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lesson = lessons[index];
  const complete = () =>
    setDone((prev) => (prev.includes(index) ? prev : [...prev, index]));
  const bookmarked = saved.includes(index);
  function go(i: number) {
    setChoice(undefined);
    setIndex(i);
    setTab("Overview");
    if (
      stage.current &&
      (stage.current.getBoundingClientRect().top < 0 || i === quiz)
    ) {
      stage.current.focus({ preventScroll: true });
      stage.current.scrollIntoView?.({ block: "start" });
    }
  }
  function showList(onlySaved: boolean) {
    setFilter(onlySaved);
    contents.current?.focus({ preventScroll: true });
    contents.current?.scrollIntoView?.({ block: "nearest" });
  }
  return (
    <div className="academy-app">
      <header>
        <div>
          <Brand />
          <button aria-pressed={filter} onClick={() => showList(!filter)}>
            <Bookmark size={18} fill={filter ? "currentColor" : "none"} />
            {filter ? "All lessons" : "Saved lessons"}
          </button>
          <Avatar />
        </div>
      </header>
      <main>
        <div className="academy-heading">
          <div>
            <h1>Colour Theory</h1>
            <p>
              With Nina Hart <span>·</span> Design fundamentals
            </p>
          </div>
          <div className="academy-nav">
            <button
              className="academy-jump"
              aria-label="Course content"
              onClick={() => showList(false)}
            >
              <ListVideo />
            </button>
            <button
              aria-label="Previous lesson"
              disabled={index === 0}
              onClick={() => go(index - 1)}
            >
              <ChevronLeft /> <span>Previous</span>
            </button>
            <button
              className="academy-primary"
              aria-label="Next lesson"
              disabled={index === quiz}
              onClick={() => go(index + 1)}
            >
              <span>{index === quiz - 1 ? "Take quiz" : "Next lesson"}</span>
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="academy-layout">
          <div className="academy-stage" tabIndex={-1} ref={stage}>
            {lesson ? (
              <>
                <Player
                  key={index}
                  index={index}
                  time={positions[index]}
                  seek={(time) => {
                    setPositions((prev) =>
                      prev.map((v, i) => (index === i ? time : v)),
                    );
                    if (time === lesson.seconds) complete();
                  }}
                  choice={choice}
                  clear={() => setChoice(undefined)}
                />
                <div className="academy-tabs">
                  {tabs.map((t) => (
                    <button
                      key={t}
                      aria-pressed={t === tab}
                      onClick={() => {
                        setTab(t);
                        setChoice(undefined);
                      }}
                    >
                      {t}
                    </button>
                  ))}
                  <button
                    aria-label={bookmarked ? "Remove bookmark" : "Save lesson"}
                    title={bookmarked ? "Remove bookmark" : "Save lesson"}
                    aria-pressed={bookmarked}
                    onClick={() =>
                      setSaved(
                        bookmarked
                          ? saved.filter((i) => i !== index)
                          : [...saved, index],
                      )
                    }
                  >
                    <Bookmark fill={bookmarked ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="academy-detail">
                  {tab === "Overview" ? (
                    <>
                      <h2>{lesson.title}</h2>
                      <p>{lesson.summary}</p>
                      <button
                        className="academy-link"
                        onClick={() => setTab("Exercise")}
                      >
                        Try the exercise <ArrowRight />
                      </button>
                    </>
                  ) : tab === "Notes" ? (
                    <>
                      <h2>
                        <NotebookPen /> Lesson notes
                      </h2>
                      <textarea
                        aria-label="Lesson notes"
                        placeholder="Write down an observation…"
                        value={notes[index] || ""}
                        onChange={(e) =>
                          setNotes({ ...notes, [index]: e.target.value })
                        }
                      />
                      <p>Notes stay with this lesson until you reload.</p>
                    </>
                  ) : (
                    <>
                      <h2>{lesson.task}</h2>
                      <div className="academy-options">
                        {lesson.options.map((c) => (
                          <button
                            key={c}
                            aria-pressed={choice === c}
                            onClick={() => {
                              setChoice(c);
                              if (c === lesson.correct) complete();
                            }}
                          >
                            <span style={{ background: colours[c] }} />
                            {c}
                          </button>
                        ))}
                      </div>
                      {choice && (
                        <p role="status">
                          {choice === lesson.correct
                            ? "Correct!"
                            : "Try again."}{" "}
                          {lesson.hint}
                        </p>
                      )}
                      {choice && (
                        <button
                          className="academy-link"
                          onClick={() => setChoice(undefined)}
                        >
                          <RotateCcw />
                          Reset colours
                        </button>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              <Quiz
                attempt={attempt}
                update={(a) => {
                  setAttempt(a);
                  if (a.score === questions.length) complete();
                }}
                back={() => go(quiz - 1)}
              />
            )}
          </div>
          <aside tabIndex={-1} ref={contents} aria-label="Chapters">
            <div className="academy-progress">
              <h2>{filter ? "Saved lessons" : "Course content"}</h2>
              <div>
                <span>
                  {done.length === titles.length
                    ? "Course complete"
                    : done.length + " of " + titles.length + " complete"}
                </span>
                <b>{Math.round((done.length / titles.length) * 100)}%</b>
              </div>
              <progress
                aria-label="Course progress"
                value={done.length}
                max={titles.length}
              />
            </div>
            <div className="academy-list">
              {titles.map((title, i) =>
                filter && !saved.includes(i) ? null : (
                  <button
                    key={title}
                    aria-label={title}
                    aria-current={i === index ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    <Thumb i={i} />
                    <span>
                      {title}
                      <small>
                        {i === quiz ? (
                          <>
                            <GraduationCap />3 questions
                          </>
                        ) : (
                          <>
                            <Clock3 />
                            {clock(lessons[i].seconds)}
                          </>
                        )}
                      </small>
                    </span>
                    {done.includes(i) ? (
                      <span
                        className="academy-tick"
                        role="img"
                        aria-label="Completed"
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                    ) : index === i ? (
                      <AudioLines size={19} />
                    ) : (
                      <span className="academy-ring" />
                    )}
                  </button>
                ),
              )}
              {filter && (
                <div className="academy-empty">
                  {!saved.length && (
                    <p>
                      No saved lessons yet. Use the bookmark under a lesson to
                      keep it here.
                    </p>
                  )}
                  <button
                    className="academy-link"
                    onClick={() => setFilter(false)}
                  >
                    Show course content
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
