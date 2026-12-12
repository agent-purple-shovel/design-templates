import React, { useRef, useState, useLayoutEffect } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Plus,
  Minus,
  Sun,
  Sunrise,
} from "lucide-react";
import { rooms, type Room, type Study } from "./rooms";
import Section from "./Section";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700";
const label = "font-mono uppercase tracking-[.12em] text-xs";
const number = (i: number) => String(i + 1).padStart(2, "0");

function Masthead() {
  const [open, toggle] = useState(false);
  const Icon = open ? Minus : Plus;
  return (
    <header className="border-b border-stone-300">
      <div className="flex items-center justify-between py-5 sm:py-6">
        <div className="flex items-center gap-2 text-2xl font-semibold tracking-[-.06em]">
          <svg
            width="35"
            height="35"
            viewBox="-18 -18 36 36"
            aria-hidden="true"
          >
            {[0, 45, 90, 135].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M0 -18 2 0 0 18 -2 0Z"
              />
            ))}
          </svg>
          Sidereal
        </div>
        <button
          className={`flex gap-1 sm:gap-3 items-center text-sm cursor-pointer min-h-11 hover:underline ${focus}`}
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          Project information <Icon size={17} />
        </button>
      </div>
      {open && (
        <div className="grid gap-4 md:grid-cols-2 pb-7 text-sm leading-relaxed">
          <p className="max-w-lg">
            Hillside Library follows the contours of Te Rimu Ridge. A single
            room climbs from the public footpath to a grove of beech trees, with
            the town collection at its highest point.
          </p>
          <p>
            Te Rimu District Council · 860 m²
            <br />
            In situ concrete, local oak and laminated pine
          </p>
        </div>
      )}
    </header>
  );
}

export default function App({ chapters = rooms }: { chapters?: Room[] }) {
  const [selected, select] = useState<string | null>(null);
  const [study, change] = useState<Study>("Morning");
  const origin = useRef<HTMLButtonElement | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const [whole, showWhole] = useState(false);
  const morning = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const room = chapters.find((r) => r.id === selected);
  const missing = room && !room.studies[study];
  const visible = missing ? "Morning" : study;
  useLayoutEffect(() => {
    if (selected) {
      heading.current?.focus({ preventScroll: true });
      morning.current?.scrollIntoView?.({ block: "nearest" });
    } else if (origin.current) {
      origin.current.focus();
      // A narrower viewport can hide the original marker while a detail is open.
      if (document.activeElement !== origin.current) {
        Array.from(list.current?.querySelectorAll("button") ?? [])
          .find((b) => b.value === origin.current?.value)
          ?.focus();
      }
    }
  }, [selected]);
  function visit(r: Room, button: HTMLButtonElement) {
    if (!selected) origin.current = button;
    select(selected === r.id ? null : r.id);
  }
  return (
    <main className="mx-auto max-w-[1680px] bg-white text-[#22231f] px-[5vw] pb-10 font-sans">
      <Masthead />
      <div className="flex flex-wrap items-end justify-between gap-5 pt-7 md:pt-10">
        <div>
          <h1 className="font-serif text-[clamp(2.7rem,5.6vw,6.5rem)] tracking-[-.055em] leading-none">
            Hillside Library
          </h1>
          <p className="mt-3 text-sm text-stone-600">
            Te Rimu, New Zealand <span className="mx-2 text-stone-400">/</span>{" "}
            Civic <span className="mx-2 text-stone-400">/</span> 2025
          </p>
        </div>
        <div
          role="group"
          aria-label="Daylight study"
          className="flex rounded-full bg-stone-100 p-1 text-sm"
        >
          {(["Morning", "Afternoon"] as const).map((time) => {
            const Icon = time === "Morning" ? Sunrise : Sun;
            return (
              <button
                key={time}
                ref={time === "Morning" ? morning : undefined}
                aria-pressed={study === time}
                onClick={() => change(time)}
                className={`flex items-center gap-2 rounded-full px-4 py-2.5 cursor-pointer aria-pressed:bg-[#252621] aria-pressed:text-white hover:underline ${focus}`}
              >
                <Icon size={17} />
                {time}
              </button>
            );
          })}
        </div>
      </div>
      <div
        className={
          room
            ? "grid md:grid-cols-[1.6fr_1fr] items-center gap-5 md:gap-12 my-6"
            : "mt-4"
        }
      >
        <figure>
          <div className="overflow-hidden mb-2">
            <div
              className={
                room || whole
                  ? "relative"
                  : "relative w-[240%] -ml-[48%] md:w-full md:ml-0"
              }
            >
              <Section study={visible} room={room} />
              {chapters.map((r, i) => (
                <button
                  key={r.id}
                  value={r.id}
                  aria-label={`Locate ${r.title}`}
                  onClick={(e) => visit(r, e.currentTarget)}
                  style={{
                    left: r.key.x / 14.4 + "%",
                    top: r.key.top / 4.45 + "%",
                    height: (r.key.y - r.key.top) / 4.45 + "%",
                  }}
                  className={`group absolute hidden ${room ? "" : "md:flex"} flex-col items-center w-11 -translate-x-1/2 cursor-pointer ${focus}`}
                >
                  <span className="rounded-full bg-[#23241f] text-white font-mono text-xs size-7 lg:text-sm lg:size-9 flex items-center justify-center group-hover:bg-amber-800">
                    {number(i)}
                  </span>
                  <span className="w-px flex-1 bg-stone-800" />
                  <span className="size-2 bg-stone-900 ring-2 ring-white rounded-full" />
                </button>
              ))}
            </div>
          </div>
          <figcaption
            className={`flex items-center justify-between gap-2 text-stone-600 ${label}`}
          >
            <span>
              {room
                ? `Detail ${number(chapters.indexOf(room))} · ${visible}`
                : "Section A–A′"}
            </span>
            {missing && (
              <span className="text-amber-900 text-right">Morning only</span>
            )}
            {!room && (
              <span className="hidden md:flex items-end justify-between w-[6.95%] relative mr-7 tracking-normal">
                <span className="absolute right-full mr-2">0</span>
                <svg className="w-full" viewBox="0 0 90 13" aria-hidden="true">
                  <path
                    d="M0 0v12h90V0 M45 0v12"
                    fill="none"
                    stroke="currentColor"
                  />
                  <path d="M0 6h45v6H0z" />
                </svg>
                <span className="absolute left-full ml-2 whitespace-nowrap">
                  5 m
                </span>
              </span>
            )}
            {!room && (
              <button
                className={`md:hidden cursor-pointer min-h-11 underline underline-offset-4 ${focus}`}
                onClick={() => showWhole(!whole)}
              >
                {whole ? "Enlarge section" : "Fit whole section"}
              </button>
            )}
          </figcaption>
        </figure>
        {chapters.map((chapter) => (
          <article key={chapter.id} hidden={chapter !== room}>
            <button
              className={`flex items-center gap-2 cursor-pointer hover:underline text-sm min-h-11 ${focus}`}
              onClick={() => select(null)}
            >
              <ArrowLeft size={16} />
              Full section
            </button>
            <h2
              ref={chapter === room ? heading : undefined}
              tabIndex={-1}
              className={`font-serif text-4xl tracking-tight my-3 ${focus}`}
            >
              {chapter.title}
            </h2>
            <p className="leading-relaxed">{chapter.story}</p>
            <div
              aria-live="polite"
              className="mt-4 text-sm leading-relaxed text-stone-700"
            >
              {chapter === room && missing && (
                <p className="font-semibold mb-2">
                  No afternoon study for this detail. Showing the morning
                  drawing.
                </p>
              )}
              {Object.entries(chapter.studies).map(([time, description]) => (
                <p key={time} hidden={time !== visible}>
                  {description}
                </p>
              ))}
              {chapter === room && missing && (
                <button
                  className={`block underline cursor-pointer min-h-11 ${focus}`}
                  onClick={() => {
                    change("Morning");
                    morning.current?.focus();
                  }}
                >
                  Use morning study
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <nav
        aria-label="Section chapters"
        className="mt-2 md:mt-9 border-t border-stone-400"
      >
        <ol ref={list} className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-8">
          {chapters.map((r, i) => (
            <li className="border-b border-stone-200 lg:border-0" key={r.id}>
              <button
                value={r.id}
                aria-current={selected === r.id ? "location" : undefined}
                onClick={(e) => visit(r, e.currentTarget)}
                className={`group grid w-full grid-cols-[auto_1fr_auto] items-baseline text-left gap-x-4 gap-y-1 py-4 md:py-6 cursor-pointer hover:text-amber-800 aria-current:text-amber-800 ${focus}`}
              >
                <span className="font-mono text-sm text-amber-800">
                  {number(i)}
                </span>
                <span className="font-serif text-[clamp(1.25rem,1.75vw,2rem)] leading-tight tracking-tight">
                  {r.title}
                </span>
                <ArrowUpRight aria-hidden size={17} className="self-center" />
                <span className="col-start-2 col-span-2 text-sm text-stone-600">
                  {r.caption}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </main>
  );
}
