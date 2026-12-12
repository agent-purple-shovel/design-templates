import React, { useState } from "react";
import { ArrowLeftRight, PencilLine, Plus, Star } from "lucide-react";
import {
  criteria,
  reviewers,
  average,
  type Candidate,
  type Card,
} from "./model";
import { Modal } from "./Controls";
import Portrait from "./Portrait";

function Editor({
  person,
  index,
  save,
  close,
}: {
  person: Candidate;
  index: number;
  save: (card: Card) => void;
  close: () => void;
}) {
  const [draft, setDraft] = useState(person.cards[index]);
  const [error, setError] = useState(false);
  return (
    <Modal title="Edit scorecard" close={close}>
      <p>
        {person.name} · {reviewers[index].name}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.scores.includes(0) || !draft.note.trim()) {
            setError(true);
            return;
          }
          save({ ...draft, note: draft.note.trim() });
        }}
      >
        {criteria.map((category, i) => (
          <fieldset key={category}>
            <legend>{category}</legend>
            <div className="talent-line">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  aria-label={category + " " + n}
                  aria-pressed={draft.scores[i] === n}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      scores: draft.scores.map((v, j) => (i === j ? n : v)),
                    })
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <label>
          Interview notes
          <textarea
            rows={4}
            maxLength={600}
            value={draft.note}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          />
        </label>
        {error && (
          <p role="alert">Rate all four skills and add interview notes.</p>
        )}
        <div className="talent-between">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="talent-primary">Save scorecard</button>
        </div>
      </form>
    </Modal>
  );
}

function Compare({ person, close }: { person: Candidate; close: () => void }) {
  const [a, b] = person.cards;
  const diffs = a.scores.map((v, i) => Math.abs(v - b.scores[i]));
  const max = Math.max(...diffs);
  return (
    <Modal title="Compare feedback" close={close}>
      <p>{person.name} · Ratings out of 5</p>
      <table>
        <thead>
          <tr>
            <th>Skill</th>
            {reviewers.map((r) => (
              <th key={r.name}>{r.name.split(" ")[0]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {criteria.map((c, i) => (
            <tr key={c} className={max && diffs[i] === max ? "talent-gap" : ""}>
              <th>{c}</th>
              <td>{a.scores[i]}</td>
              <td>{b.scores[i]}</td>
            </tr>
          ))}
          <tr>
            <th>Average</th>
            <td>{average(a)}</td>
            <td>{average(b)}</td>
          </tr>
        </tbody>
      </table>
      <p>
        {max
          ? "Largest gap (" +
            max +
            "): " +
            criteria.filter((_, i) => diffs[i] === max).join(", ")
          : "Both reviewers agree on every skill."}
      </p>
      {person.cards.map((card, i) => (
        <section key={i}>
          <strong>{reviewers[i].name}</strong>
          <p>{card.note}</p>
        </section>
      ))}
    </Modal>
  );
}

export default function Feedback({
  person,
  update,
}: {
  person: Candidate;
  update: (cards: Card[]) => void;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  const [compare, setCompare] = useState(false);
  const ready = person.cards.every((card) => card.note);
  return (
    <section>
      <div className="talent-between talent-heading">
        <h2>Interview scorecards</h2>
        <button
          className="talent-compare"
          disabled={!ready}
          onClick={() => setCompare(true)}
        >
          <ArrowLeftRight size={17} />
          Compare<span> feedback</span>
        </button>
      </div>
      {!ready && <p>Complete both scorecards to compare feedback.</p>}
      <div className="talent-cards">
        {person.cards.map((card, i) => (
          <article key={i}>
            <div className="talent-line">
              <Portrait id={i + 8} />
              <div className="talent-who">
                <strong>{reviewers[i].name}</strong>
                <small>{reviewers[i].role}</small>
              </div>
              <button
                className="talent-square"
                aria-label={
                  (card.note ? "Edit" : "Add") +
                  " scorecard for " +
                  reviewers[i].name
                }
                onClick={() => setEditing(i)}
              >
                {card.note ? <PencilLine /> : <Plus />}
              </button>
            </div>
            {card.note ? (
              <>
                <div className="talent-total">
                  <Star fill="currentColor" size={19} />
                  {average(card)}
                  <small>/ 5</small>
                </div>
                {criteria.map((category, j) => (
                  <div className="talent-rating" key={category}>
                    {category}
                    <span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i
                          key={n}
                          className={n <= card.scores[j] ? "talent-on" : ""}
                        />
                      ))}
                    </span>
                    <strong>{card.scores[j]}</strong>
                  </div>
                ))}
                <p>{card.note}</p>
              </>
            ) : (
              <button className="talent-add" onClick={() => setEditing(i)}>
                Add scorecard
              </button>
            )}
          </article>
        ))}
      </div>
      {editing !== null && (
        <Editor
          person={person}
          index={editing}
          close={() => setEditing(null)}
          save={(card) => {
            update(person.cards.map((old, j) => (editing === j ? card : old)));
            setEditing(null);
          }}
        />
      )}
      {compare && <Compare person={person} close={() => setCompare(false)} />}
    </section>
  );
}
