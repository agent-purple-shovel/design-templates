import React, { useLayoutEffect, useRef, useState } from "react";
import { Check, X, ChevronDown } from "lucide-react";
import { owners, stages, money, type Deal } from "./model";
import { Mark, Portrait } from "./Art";

export function Choice({
  label,
  options,
  value,
  onChange,
  children,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
  children?: React.ReactNode;
}) {
  return (
    <label className="pipeline-choice">
      {children}
      {options[value]}
      <ChevronDown size={15} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {options.map((option, i) => (
          <option key={option} value={i}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Dialog({
  deal,
  stage,
  owner,
  close,
  move,
  add,
}: {
  deal?: Deal;
  stage: number;
  owner: number;
  close: () => void;
  move: (stage: number) => void;
  add: (deal: Omit<Deal, "id">) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [assigned, setAssigned] = useState(owner);
  const [target, setTarget] = useState(stage);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    node.querySelector<HTMLElement>("input,button[aria-current=true]")?.focus();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="pipeline-dialog"
      aria-labelledby="pipeline-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <button
          className="pipeline-icon pipeline-close"
          onClick={close}
          aria-label="Close"
        >
          <X size={19} />
        </button>
        {deal ? (
          <>
            <h2 id="pipeline-title">
              <Mark id={deal.id} />
              {deal.company}
            </h2>
            <p>{deal.project}</p>
            <strong>{money(deal.value)}</strong>
            <dl>
              <dt>Owner</dt>
              <dd>
                <Portrait owner={deal.owner} />
                {owners[deal.owner]}
              </dd>
              <dt>Contact</dt>
              <dd>{deal.contact}</dd>
              <dt>Close date</dt>
              <dd>
                {new Date(deal.date + "T12:00:00").toLocaleDateString("en-AU", {
                  dateStyle: "long",
                })}
              </dd>
            </dl>
            {deal.note && <p className="pipeline-note">{deal.note}</p>}
            <h3>Move to stage</h3>
            {stages.map((name, i) => (
              <button
                key={name}
                className="pipeline-destination"
                aria-current={i === stage}
                onClick={() => (i === stage ? close() : move(i))}
              >
                <span className={"pipeline-pie pipeline-s" + i} />
                {name}
                {i === stage && <Check size={17} />}
              </button>
            ))}
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              const field = (name: string) => String(fields.get(name)).trim();
              add({
                company: field("company"),
                project: field("project"),
                value: Number(field("value")),
                date: field("date"),
                owner: assigned,
                stage: target,
                contact: field("contact"),
                note: field("note"),
              });
            }}
          >
            <h2 id="pipeline-title">New deal</h2>
            <label>
              Company
              <input name="company" required maxLength={50} pattern=".*\S.*" />
            </label>
            <label>
              Deal name
              <input name="project" required maxLength={70} pattern=".*\S.*" />
            </label>
            <label>
              Contact
              <input name="contact" required maxLength={50} pattern=".*\S.*" />
            </label>
            <label>
              Value (AUD)
              <input
                name="value"
                required
                type="number"
                min={1}
                max={999999999}
              />
            </label>
            <label>
              Close date
              <input
                name="date"
                type="date"
                required
                min="2000-01-01"
                max="2099-12-31"
              />
            </label>
            <Choice
              label="Deal owner"
              options={owners}
              value={assigned}
              onChange={setAssigned}
            >
              <Portrait owner={assigned} />
            </Choice>
            <Choice
              label="Stage"
              options={stages}
              value={target}
              onChange={setTarget}
            >
              <span className={"pipeline-pie pipeline-s" + target} />
            </Choice>
            <label>
              Note (optional)
              <input name="note" maxLength={180} />
            </label>
            <button className="pipeline-primary">Create deal</button>
          </form>
        )}
      </div>
    </dialog>
  );
}
