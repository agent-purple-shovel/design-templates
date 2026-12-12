import React from "react";
import {
  Check,
  Clock3,
  CircleAlert,
  ChevronRight,
  Paperclip,
} from "lucide-react";
import {
  frameworks,
  owners,
  statusOf,
  type Mapping,
  type Control,
} from "./matrix";
const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");
export function MatrixRow({
  c,
  row,
  open,
  library,
}: {
  c: Control;
  row: Mapping[];
  open: () => void;
  library: boolean;
}) {
  const status = statusOf(row);
  return (
    <button className="statute-line statute-row" onClick={() => open()}>
      <span className="statute-name">
        {library ? (
          <>
            <Paperclip size={16} />
            <code className="statute-mobile-id">{c.id}</code>
          </>
        ) : (
          <code>{c.id}</code>
        )}
        {library ? c.file : c.name}
      </span>
      <span className="statute-person">
        {library ? (
          c.date
        ) : (
          <>
            <span
              className={
                "statute-avatar statute-person-" + owners.indexOf(c.owner)
              }
            >
              {initials(c.owner)}
            </span>
            {c.owner}
          </>
        )}
      </span>
      {row.map((value, k) => {
        const Symbol =
          value === "Approved"
            ? Check
            : value === "Pending"
              ? Clock3
              : CircleAlert;
        return (
          <span key={k} className="statute-ref">
            <span className={"statute-tag statute-" + value}>
              <Symbol size={13} strokeWidth={2.4} />
              <span className="statute-sr">
                {frameworks[k]} {value}
              </span>
              {c.refs[k]}
            </span>
          </span>
        );
      })}
      <span className="statute-evidence">
        {library ? (
          c.id
        ) : (
          <>
            <Paperclip size={15} />
            {row.every((v) => v === "Missing")
              ? "None"
              : c.file.split(".").at(-1)?.toUpperCase()}
          </>
        )}
      </span>
      <span
        className={
          "statute-status statute-" +
          (status === "Covered"
            ? "Approved"
            : status === "Gap"
              ? "Missing"
              : "Pending")
        }
      >
        <i />
        {status}
        <ChevronRight size={16} />
      </span>
    </button>
  );
}
