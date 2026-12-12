import React, {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, FileText, X } from "lucide-react";
import { frameworks, type Control, type Mapping } from "./matrix";

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="statute-dialog"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X size={21} />
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function Inspector({
  control: c,
  row,
  locked,
  close,
  save,
}: {
  control: Control;
  row: Mapping[];
  locked: boolean;
  close: () => void;
  save: (next: Mapping[]) => void;
}) {
  const [draft, setDraft] = useState(row);
  const changed = draft.some((v, i) => row[i] !== v);
  const pending = row.includes("Pending");
  return (
    <>
      <p>
        {c.id} · {c.domain} · {c.owner}
      </p>
      <div className="statute-document">
        <strong>
          <FileText size={18} />
          {c.file}
        </strong>
        <p>Collected {c.date}</p>
        <p>{c.summary}</p>
      </div>
      <h3>Evidence mapping</h3>
      <p>
        {locked
          ? "Reopen the audit to edit this mapping."
          : changed
            ? "New mappings will go into review. Unticked references will have a gap."
            : row.includes("Missing")
              ? "Tick missing references supported by this file to submit them for review."
              : pending
                ? "Check the evidence against the pending references before approval."
                : "All references approved. Untick a reference to remove the link."}
      </p>
      {draft.map((value, i) => (
        <label key={i} className="statute-mapping">
          <input
            type="checkbox"
            disabled={locked}
            checked={value !== "Missing"}
            onChange={(e) =>
              setDraft(
                draft.map((v, j) =>
                  i !== j
                    ? v
                    : !e.target.checked
                      ? "Missing"
                      : row[i] === "Missing"
                        ? "Pending"
                        : row[i],
                ),
              )
            }
          />
          {frameworks[i]} <code>{c.refs[i]}</code>
          <span className={"statute-" + value}>{value}</span>
        </label>
      ))}
      {!locked && (
        <footer>
          <button className="statute-button" onClick={close}>
            Cancel
          </button>
          {!changed && pending ? (
            <button
              className="statute-button statute-primary"
              onClick={() =>
                save(row.map((v) => (v === "Pending" ? "Approved" : v)))
              }
            >
              <Check size={17} />
              Approve evidence
            </button>
          ) : (
            <button
              className="statute-button statute-primary"
              disabled={!changed}
              onClick={() => save(draft)}
            >
              {draft.some((v, i) => v === "Pending" && row[i] === "Missing")
                ? "Submit for review"
                : "Save mapping"}
            </button>
          )}
        </footer>
      )}
    </>
  );
}
