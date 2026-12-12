import React, { useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ReceiptText,
} from "lucide-react";
import { supper, edition } from "./recipes";
import { quantity, shoppingList, type Recipe } from "./shopping";
import Woodcut from "./Woodcut";
import { Counter } from "./Counter";
import "./mise.css";

function toggle<T>(values: T[], key: T) {
  return values.includes(key)
    ? values.filter((v) => v !== key)
    : [...values, key];
}

function Flourish() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 28" width="88" fill="currentColor">
      <path d="M50 26Q39 14 49 2Q60 13 50 26M45 24Q28 22 25 6Q42 10 45 24M55 24Q59 10 75 6Q72 22 55 24M36 26Q15 28 6 15Q26 15 36 26M64 26Q82 28 94 15Q74 15 64 26" />
    </svg>
  );
}

export default function App({ recipes = supper }: { recipes?: Recipe[] } = {}) {
  const [covers, setCovers] = useState(4);
  const [omitted, setOmitted] = useState<number[]>([]);
  const [docket, setDocket] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  function listFor(count: number, excluded: number[]) {
    return shoppingList(
      recipes.filter((_, i) => !excluded.includes(i)),
      count,
    );
  }
  const items = listFor(covers, omitted);

  function changeOrder(next: number, excluded: number[]) {
    // A changed quantity needs checking again, even after restoring a course.
    const previous = new Map(items.map((item) => [item.key, item.total]));
    const unchanged = listFor(next, excluded).filter(
      (item) => previous.get(item.key) === item.total,
    );
    setChecked(
      unchanged.map((item) => item.key).filter((key) => checked.includes(key)),
    );
    setOmitted(excluded);
    setCovers(next);
  }
  function turn() {
    setDocket(!docket);
    heading.current?.focus();
    heading.current?.scrollIntoView?.({ block: "start" });
  }
  return (
    <main className="mise min-h-screen flex items-center justify-center">
      <article className="book grid w-full">
        <section className={docket ? "leaf front docket" : "leaf front cover"}>
          <div className="frame flex flex-col items-center">
            <h1 ref={heading} tabIndex={-1} className="w-full text-center">
              {docket ? (
                "Kitchen docket"
              ) : (
                <>
                  <span className="eyebrow flex items-center justify-center gap-4">
                    Supper Club
                  </span>
                  Mise
                </>
              )}
            </h1>
            {!docket && <Woodcut />}
            <Counter covers={covers} change={(n) => changeOrder(n, omitted)} />
            {docket && (
              <>
                <div className="tally w-full flex justify-between items-center">
                  <h2>Shopping list</h2>
                  <p role="status">
                    {checked.length} of {items.length} checked
                  </p>
                </div>
                {!items.length && (
                  <p className="py-6">Restore a course to start your list.</p>
                )}
                <ul aria-label="Shopping list" className="w-full">
                  {items.map(({ key, name, total, unit, parts }) => {
                    const open = expanded.includes(key);
                    const amount = quantity(total, unit);
                    return (
                      <li key={key} className="item">
                        <div className="flex items-center">
                          <label className="flex items-center grow gap-3">
                            <input
                              aria-label={name + ": " + amount}
                              type="checkbox"
                              checked={checked.includes(key)}
                              onChange={() => setChecked(toggle(checked, key))}
                            />
                            <span>{name}</span>
                          </label>
                          <button
                            aria-expanded={open}
                            aria-label={name + ": " + amount}
                            onClick={() => setExpanded(toggle(expanded, key))}
                          >
                            {amount}
                            <ChevronDown aria-hidden size={16} />
                          </button>
                        </div>
                        {open && (
                          <ul className="parts">
                            {parts.map((part, index) => (
                              <li
                                className="flex justify-between gap-3"
                                key={index}
                              >
                                <span>{part.title}</span>
                                <span>{quantity(part.amount, unit)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </section>
        <section className="leaf menu flex flex-col">
          <header className="flex flex-col items-center text-center">
            <Flourish />
            <h2>{edition.title}</h2>
            <p className="eyebrow">
              {edition.season} <span aria-hidden="true">✳</span> {edition.issue}
            </p>
          </header>
          <div className="courses">
            {recipes.map(({ course, title, description }, index) => {
              const off = omitted.includes(index);
              return (
                <section
                  key={index}
                  className={off ? "course omitted" : "course"}
                >
                  <p className="eyebrow">{course}</p>
                  <h3>{title}</h3>
                  <p className="description">{description}</p>
                  <button
                    aria-label={(off ? "Restore " : "Omit ") + title}
                    title={off ? "Restore course" : "Omit course"}
                    onClick={() => changeOrder(covers, toggle(omitted, index))}
                  >
                    <span>
                      {!off && <Check size={17} strokeWidth={3} aria-hidden />}
                    </span>
                  </button>
                </section>
              );
            })}
          </div>
          <button className="turn w-full gap-3" onClick={turn}>
            {docket ? (
              <>
                <ArrowLeft aria-hidden size={20} />
                Back to menu
              </>
            ) : (
              <>
                <ReceiptText aria-hidden size={20} />
                Kitchen docket
                <ArrowRight aria-hidden className="ml-auto" size={21} />
              </>
            )}
          </button>
        </section>
      </article>
      <svg className="grain" aria-hidden="true" width="100%" height="100%">
        <filter id="mise-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".75"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#mise-grain)" />
      </svg>
    </main>
  );
}
