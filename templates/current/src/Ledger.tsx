import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { money, signed, start, type Row } from "./model";

type Line = [string, (row: Row) => number];
const inflows: Line[] = [
  ["Retainers", (r) => r.retainers],
  ["Project fees", (r) => r.projects],
  ["Other receipts", (r) => Math.max(0, r.adjustment)],
];
const outflows: Line[] = [
  ["Payroll", (r) => r.payroll],
  ["Operating costs", (r) => r.costs],
  ["Other spending", (r) => Math.max(0, -r.adjustment)],
];
export default function Ledger({
  rows,
  other,
  comparison,
  onEdit,
}: {
  rows: Row[];
  other: Row[];
  comparison: string;
  onEdit: (index: number) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [first, setFirst] = useState(1);
  const visible = (r: Row) =>
    r.month === data[first].month || r.month === data[first + 1].month;
  const data = rows.slice(start - 1);
  function group(label: string, items: Line[], total: (row: Row) => number) {
    const open = expanded.includes(label);
    return (
      <>
        <tr>
          <th scope="row">
            <button
              aria-expanded={open}
              onClick={() =>
                setExpanded(
                  open
                    ? expanded.filter((n) => n !== label)
                    : [...expanded, label],
                )
              }
            >
              <ChevronRight size={16} />
              {label}
            </button>
          </th>
          {data.map((r) => (
            <td key={r.month} data-phone={visible(r)}>
              {money(total(r))}
            </td>
          ))}
        </tr>
        {open &&
          items.map(([name, get]) => (
            <tr className="current-detail" key={name}>
              <th scope="row">{name}</th>
              {data.map((r) => (
                <td key={r.month} data-phone={visible(r)}>
                  {money(get(r))}
                </td>
              ))}
            </tr>
          ))}
      </>
    );
  }
  return (
    <section className="current-ledger">
      <div className="current-ledger-head">
        <h2>Cash flow</h2>
        <span>Monthly · AUD</span>
        <div className="current-pager">
          <button
            aria-label="Previous month"
            disabled={first === 0}
            onClick={() => setFirst(first - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            aria-label="Next month"
            disabled={first === data.length - 2}
            onClick={() => setFirst(first + 1)}
          >
            <ChevronRight size={17} />
          </button>
          <span className="current-hidden" aria-live="polite">
            {data[first].month} and {data[first + 1].month}
          </span>
        </div>
      </div>
      <div
        className="current-scroll"
        role="region"
        aria-label="Monthly cash flow"
        tabIndex={0}
      >
        <table aria-label="Cash flow in AUD">
          <thead>
            <tr>
              <th scope="col">Category</th>
              {data.map((r, i) => (
                <th key={r.month} data-phone={visible(r)} scope="col">
                  {r.month} {i === 0 ? "2025" : "2026"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Opening balance</th>
              {data.map((r) => (
                <td key={r.month} data-phone={visible(r)}>
                  {money(r.opening)}
                </td>
              ))}
            </tr>
            {group("Cash in", inflows, (r) => r.receipts)}
            {group("Cash out", outflows, (r) => r.expenses)}
            <tr className="current-net">
              <th scope="row">Net cash flow</th>
              {data.map((r) => (
                <td key={r.month} data-phone={visible(r)} data-loss={r.net < 0}>
                  {signed(r.net)}
                </td>
              ))}
            </tr>
            <tr className="current-total">
              <th scope="row">Closing balance</th>
              {data.map((r, i) => (
                <td key={r.month} data-phone={visible(r)}>
                  {i === 0 ? (
                    money(r.balance)
                  ) : (
                    <button
                      aria-label={"Set " + r.month + " balance"}
                      onClick={() => onEdit(i + start - 1)}
                    >
                      {money(r.balance)}
                    </button>
                  )}
                </td>
              ))}
            </tr>
            {other.length > 0 && (
              <>
                <tr>
                  <th scope="row">{comparison}</th>
                  {other.slice(start - 1).map((r) => (
                    <td key={r.month} data-phone={visible(r)}>
                      {money(r.balance)}
                    </td>
                  ))}
                </tr>
                <tr className="current-net">
                  <th scope="row">Difference</th>
                  {data.map((r, i) => {
                    const diff = r.balance - other[i + start - 1].balance;
                    return (
                      <td
                        key={r.month}
                        data-phone={visible(r)}
                        data-loss={diff < 0}
                      >
                        {signed(diff)}
                      </td>
                    );
                  })}
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
